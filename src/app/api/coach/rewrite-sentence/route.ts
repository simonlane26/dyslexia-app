// src/app/api/coach/rewrite-sentence/route.ts
import 'server-only';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { createSupabaseServerClient } from '@/lib/supabase';
import { isDsaPlan } from '@/lib/dsa';

const FREE_REWRITE_LIMIT = 3;

function getExtensionSecret() {
  const s = process.env.EXTENSION_TOKEN_SECRET;
  if (!s) return null;
  return new TextEncoder().encode(s);
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store', ...CORS_HEADERS } });
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// --- helpers ---------------------------------------------------------------

function cleanEnv(v?: string | null) {
  const s = (v || '').trim().replace(/^"(.*)"$/, '$1');
  return s;
}

const OPENAI_KEY = cleanEnv(process.env.OPENAI_API_KEY);
const OPENROUTER_KEY = cleanEnv(process.env.OPENROUTER_API_KEY);
const SITE_URL = cleanEnv(process.env.NEXT_PUBLIC_SITE_URL) || 'http://localhost:3000';

function buildRewritePrompt(intent?: { audience: string; purpose: string; tone: string }, simplerOnly?: boolean) {
  let basePrompt =
    'You are a helpful writing assistant for dyslexic users. ' +
    (simplerOnly
      ? 'Your job is to rewrite a selected sentence in a simpler way.\n\n'
      : 'Your job is to rewrite a selected sentence in 3 different ways.\n\n') +
    '⚠️ CRITICAL RULES:\n' +
    '- NEVER use grammar terminology\n' +
    (simplerOnly ? '' : '- Each rewrite should have a different goal\n') +
    '- Keep the core meaning intact\n' +
    '- Be genuinely helpful and encouraging\n\n';

  // Add intent context if provided
  if (intent) {
    const audienceContext = {
      friend: 'writing for a friend - keep it casual and warm',
      teacher: 'writing for a teacher - be clear and well-organized',
      boss: 'writing for a boss - be professional and direct',
      general: 'writing for anyone - make it easy for everyone to understand',
    }[intent.audience] || 'general audience';

    const purposeContext = {
      inform: 'help the reader understand something new',
      persuade: 'convince the reader to agree or take action',
      explain: 'give clear instructions the reader can follow',
      story: 'tell an engaging story the reader will enjoy',
    }[intent.purpose] || 'inform';

    const toneContext = {
      casual: 'Keep the tone casual and friendly, like texting',
      neutral: 'Keep the tone neutral - not too formal, not too casual',
      formal: 'Keep the tone formal and professional',
    }[intent.tone] || 'neutral';

    basePrompt += `📌 CONTEXT: The writer is ${audienceContext}. ` +
      `Their goal is to ${purposeContext}. ${toneContext}.\n\n` +
      `Tailor ALL rewrites to match this context.\n\n`;
  }

  if (simplerOnly) {
    basePrompt +=
      'Return JSON with exactly 1 alternative:\n' +
      '{\n' +
      '  "alternatives": [\n' +
      '    {\n' +
      '      "label": "Simpler",\n' +
      '      "icon": "✨",\n' +
      '      "text": "The rewritten sentence",\n' +
      '      "explanation": "Friendly word-level explanation of what changed and why — no grammar jargon. Use plain language. If a word was swapped, say what each word means. Add 1-2 short example sentences. E.g. \\"\'Too\' means extra or also. \'To\' is used before a verb. Example: I want to run. I want to talk.\\""\n' +
      '    }\n' +
      '  ]\n' +
      '}\n\n' +
      'Use easier words and a shorter structure. Match the tone and audience from the context!';
  } else {
    basePrompt +=
      'Return JSON with exactly 3 alternatives:\n' +
      '{\n' +
      '  "alternatives": [\n' +
      '    {\n' +
      '      "label": "Simpler" | "More confident" | "More formal" | "Clearer" | "Shorter",\n' +
      '      "icon": "✨" | "💪" | "👔" | "💡" | "⚡",\n' +
      '      "text": "The rewritten sentence",\n' +
      '      "explanation": "Friendly word-level explanation of what changed and why — no grammar jargon. Use plain language. If a word was swapped, say what each word means. Add 1-2 short example sentences. E.g. \\"\'Too\' means extra or also. \'To\' is used before a verb. Example: I want to run. I want to talk.\\""\n' +
      '    }\n' +
      '  ]\n' +
      '}\n\n' +
      'Choose labels that fit the sentence. Vary your approach:\n' +
      '- Simpler: Use easier words, shorter structure\n' +
      '- More confident: Remove hedging words (maybe, might, sort of)\n' +
      '- More formal: Professional language\n' +
      '- Clearer: Make the meaning more obvious\n' +
      '- Shorter: Cut unnecessary words\n\n' +
      'Match the tone and audience from the context!';
  }

  return basePrompt;
}

type Provider = {
  provider: 'openai' | 'openrouter';
  url: string;
  model: string;
  headers: Record<string, string>;
  body: (systemPrompt: string, content: string) => any;
  pickText: (rsp: Response) => Promise<string>;
};

function chooseProvider(): Provider | null {
  if (OPENAI_KEY && OPENAI_KEY.length > 20) {
    return {
      provider: 'openai',
      url: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini',
      headers: {
        Authorization: `Bearer ${OPENAI_KEY}`,
        'Content-Type': 'application/json',
      },
      body: (systemPrompt: string, content: string) => ({
        model: 'gpt-4o-mini',
        temperature: 0.5,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content },
        ],
      }),
      pickText: async (rsp: Response) => {
        const j = await rsp.json();
        return j?.choices?.[0]?.message?.content || '';
      },
    };
  }
  if (OPENROUTER_KEY && OPENROUTER_KEY.length > 20) {
    return {
      provider: 'openrouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      model: 'openai/gpt-4o-mini',
      headers: {
        Authorization: `Bearer ${OPENROUTER_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': SITE_URL,
        'X-Title': 'DyslexiaWrite Rewriter',
      },
      body: (systemPrompt: string, content: string) => ({
        model: 'openai/gpt-4o-mini',
        temperature: 0.5,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content },
        ],
      }),
      pickText: async (rsp: Response) => {
        const j = await rsp.json();
        return j?.choices?.[0]?.message?.content || '';
      },
    };
  }
  return null;
}

function jsonError(
  status: number,
  payload: any,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(payload, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

// --- handlers --------------------------------------------------------------

export function GET() {
  return new Response('SentenceRewriter OK', {
    status: 200,
    headers: { 'Cache-Control': 'no-store', ...CORS_HEADERS },
  });
}

export async function POST(req: NextRequest) {
  const p = chooseProvider();
  const baseHdrs: Record<string, string> = {
    'Cache-Control': 'no-store',
    ...CORS_HEADERS,
  };

  if (!p) {
    return jsonError(500, {
      error: 'NO_PROVIDER',
      detail:
        'Set OPENAI_API_KEY or OPENROUTER_API_KEY in .env.local and restart the dev server.',
    }, baseHdrs);
  }

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return jsonError(400, { error: 'BAD_JSON' }, baseHdrs);
  }

  const sentence = String(body?.sentence || '').slice(0, 2_000).trim();
  if (!sentence) {
    return jsonError(400, { error: 'MISSING_SENTENCE' }, baseHdrs);
  }

  // Extract intent if provided
  const intent = body?.intent;

  // Auth — accept either a Clerk session (web app) or extension JWT token;
  // resolve both to a single userId + isPro so rate limiting is consistent.
  const authHeader = req.headers.get('authorization') ?? '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const secret = getExtensionSecret();

  let userId: string | null = null;
  let isPro = false;
  let plan: unknown = undefined;

  if (bearerToken) {
    if (!secret) {
      return jsonError(401, { error: 'SIGN_IN_REQUIRED', message: 'Please sign in to use AI Rewrite.' }, baseHdrs);
    }
    try {
      const { payload } = await jwtVerify(bearerToken, secret);
      userId = (payload.userId as string) ?? null;
    } catch {
      return jsonError(401, { error: 'INVALID_TOKEN', message: 'Token invalid or expired. Reconnect at dyslexiawrite.com/extension-connect.' }, baseHdrs);
    }
    if (!userId) {
      return jsonError(401, { error: 'SIGN_IN_REQUIRED', message: 'Please sign in to use AI Rewrite.' }, baseHdrs);
    }
    try {
      const client = await clerkClient();
      const user = await client.users.getUser(userId);
      isPro = (user.publicMetadata as any)?.isPro === true;
      plan = (user.publicMetadata as any)?.plan;
    } catch {
      isPro = false;
    }
  } else {
    const session = await auth();
    userId = session.userId ?? null;
    if (!userId) {
      return jsonError(401, { error: 'SIGN_IN_REQUIRED', message: 'Please sign in to use AI Rewrite.' }, baseHdrs);
    }
    const meta = (session.sessionClaims?.publicMetadata ?? {}) as Record<string, unknown>;
    isPro = meta.isPro === true;
    plan = meta.plan;
    // sessionClaims is a cached JWT snapshot — a recent upgrade can still
    // read as false here until the token refreshes. Trust a positive claim
    // immediately; double-check a negative one before rate-limiting someone
    // who's actually Pro. Also re-fetch if `plan` is missing from the claim.
    if (!isPro || plan === undefined) {
      try {
        const client = await clerkClient();
        const user = await client.users.getUser(userId);
        isPro = (user.publicMetadata as any)?.isPro === true;
        plan = (user.publicMetadata as any)?.plan ?? plan;
      } catch {
        // leave isPro as false if the lookup itself fails
      }
    }
  }

  // Refused server-side for DSA licences, not just hidden in the UI.
  if (isDsaPlan(plan)) {
    return jsonError(
      403,
      { error: 'DSA_RESTRICTED', message: 'Rewrite sentence isn’t available on a DSA licence.' },
      baseHdrs
    );
  }

  // Free tier: FREE_REWRITE_LIMIT/day, claimed atomically up front (see
  // 013_simplify_usage_atomic.sql for why check-and-increment needs to be
  // one DB call). Pro is unlimited. Refunded below if every provider fails.
  const today = new Date().toISOString().split('T')[0];
  const db = !isPro ? createSupabaseServerClient() : null;

  if (db) {
    const { data: claimed, error: claimErr } = await db.rpc('try_increment_api_usage', {
      p_user_id: userId,
      p_feature: 'rewrite',
      p_date: today,
      p_limit: FREE_REWRITE_LIMIT,
    });

    if (claimErr) {
      console.error('[rewrite-sentence] usage claim error:', claimErr);
      return jsonError(500, { error: 'INTERNAL' }, baseHdrs);
    }

    if (typeof claimed !== 'number') {
      return jsonError(
        429,
        {
          error: 'LIMIT_REACHED',
          message: `Daily limit reached (${FREE_REWRITE_LIMIT}/${FREE_REWRITE_LIMIT}). Upgrade to Pro for unlimited rewrites.`,
        },
        baseHdrs
      );
    }
  }

  // Build system prompt with intent context
  const systemPrompt = buildRewritePrompt(intent, !isPro);

  // Timeout guard
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 25_000);

  try {
    const payload = p.body(
      systemPrompt,
      `Selected sentence:\n"""${sentence}"""\n\nPlease provide 3 alternative rewrites in the exact JSON format.`
    );

    const rsp = await fetch(p.url, {
      method: 'POST',
      headers: p.headers,
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    }).catch((e) => {
      throw new Error(`FETCH_FAIL: ${e?.message || e}`);
    });

    clearTimeout(to);

    if (!rsp.ok) {
      let detail: any = null;
      try {
        detail = await rsp.json();
      } catch {
        try {
          detail = (await rsp.text()).slice(0, 400);
        } catch {
          detail = 'No provider body';
        }
      }
      if (db) void db.rpc('refund_api_usage', { p_user_id: userId, p_feature: 'rewrite', p_date: today });
      return jsonError(502, {
        error: 'PROVIDER_ERROR',
        providerStatus: rsp.status,
        providerStatusText: rsp.statusText,
        detail,
      }, baseHdrs);
    }

    const content = await p.pickText(rsp);
    const safe = (content || '').trim();

    if (!safe) {
      if (db) void db.rpc('refund_api_usage', { p_user_id: userId, p_feature: 'rewrite', p_date: today });
      return jsonError(502, {
        error: 'EMPTY',
        detail: 'Provider returned no content.',
      }, baseHdrs);
    }

    return new Response(safe, {
      status: 200,
      headers: {
        ...baseHdrs,
        'Content-Type': 'application/json; charset=utf-8',
      },
    });
  } catch (e: any) {
    clearTimeout(to);
    if (db) void db.rpc('refund_api_usage', { p_user_id: userId, p_feature: 'rewrite', p_date: today });
    return jsonError(500, { error: 'INTERNAL' }, baseHdrs);
  }
}
