import 'server-only';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { createSupabaseServerClient } from '@/lib/supabase';
import { isDsaPlan } from '@/lib/dsa';

function getExtensionSecret() {
  const s = process.env.EXTENSION_TOKEN_SECRET;
  if (!s) return null;
  return new TextEncoder().encode(s);
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

type Provider = 'openai' | 'openrouter' | 'none';

const SYSTEM_PROMPT =
  'You simplify text for dyslexic readers. Keep meaning the same; prefer short sentences and simple words. Remove filler. Keep names and facts. Output only the simplified text.';

const SCHOOL_SYSTEM_PROMPT =
  'You make writing easier to read for children aged 8\u201316 with dyslexia. Use very short sentences. Use simple, everyday words. Keep the same meaning. Do not add explanations or comments \u2014 output only the easier version of the text. IMPORTANT: Always respond in the same language as the input text.';

// ---------- utils
const clean = (s?: string | null) => (s ?? '').trim().replace(/^"(.*)"$/, '$1');
const todayStr = () => new Date().toISOString().split('T')[0];

function getSiteOrigin(): string {
  const fromEnv = clean(process.env.NEXT_PUBLIC_SITE_URL) || clean(process.env.SITE_URL);
  if (fromEnv) return fromEnv;
  const vercel = clean(process.env.VERCEL_URL);
  if (vercel) return `https://${vercel}`;
  return 'https://www.dyslexiawrite.com';
}

// Ordered candidates — OpenAI first (cheaper), OpenRouter as a fallback so a
// single exhausted/misbehaving account doesn't take the whole feature down.
// The route tries each in turn on failure rather than committing to one.
function providers(): { provider: Provider; key: string; url: string; model: string }[] {
  const oa = clean(process.env.OPENAI_API_KEY);
  const or = clean(process.env.OPENROUTER_API_KEY);
  const list: { provider: Provider; key: string; url: string; model: string }[] = [];

  if (oa.length > 20) {
    list.push({
      provider: 'openai',
      key: oa,
      url: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini',
    });
  }
  if (or.length > 20) {
    list.push({
      provider: 'openrouter',
      key: or,
      url: 'https://openrouter.ai/api/v1/chat/completions',
      model: 'openai/gpt-4o-mini',
    });
  }
  return list;
}

const FREE_SIMPLIFY_LIMIT = 5;

// ---------- CORS (for Chrome extension)
const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// ---------- handlers
export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store', ...CORS_HEADERS } });
}

export async function POST(req: NextRequest) {
  const H: Record<string, string> = { 'Cache-Control': 'no-store', ...CORS_HEADERS };

  try {
    // 1) body
    if (!(req.headers.get('content-type') || '').includes('application/json')) {
      return NextResponse.json({ error: 'Send JSON: { "text": "..." }' }, { status: 415, headers: H });
    }
    const body = await req.json().catch(() => null as any);
    const text = String(body?.text ?? '').trim();
    const isSchoolMode = body?.isSchoolMode === true;
    // The caller declares whether this text is reading material (imported/
    // pasted content, a web page, a selection on someone else's page) or the
    // user's own composition. Defaults to 'editor' — i.e. restricted — so an
    // old/updated caller that forgets to send it fails closed, not open.
    const context: 'editor' | 'reader' = body?.context === 'reader' ? 'reader' : 'editor';
    if (!text) {
      return NextResponse.json({ error: "Missing 'text' string" }, { status: 400, headers: H });
    }
    if (text.length > 10_000) {
      return NextResponse.json({ error: 'Text too long (max 10,000 characters)' }, { status: 400, headers: H });
    }

    // 2) Auth — accept extension JWT or Clerk session; resolve both to a
    // single userId + isPro so rate limiting below is consistent either way.
    const authHeader = req.headers.get('authorization') ?? '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const secret = getExtensionSecret();

    let userId: string | null = null;
    let isPro = false;
    let plan: unknown = undefined;

    if (bearerToken) {
      if (!secret) {
        return NextResponse.json({ error: 'SIGN_IN_REQUIRED', message: 'Sign in to use AI Simplify.' }, { status: 401, headers: H });
      }
      try {
        const { payload } = await jwtVerify(bearerToken, secret);
        userId = (payload.userId as string) ?? null;
      } catch {
        return NextResponse.json({ error: 'INVALID_TOKEN', message: 'Token invalid or expired. Reconnect at dyslexiawrite.com/extension-connect.' }, { status: 401, headers: H });
      }
      if (!userId) {
        return NextResponse.json({ error: 'SIGN_IN_REQUIRED', message: 'Sign in to use AI Simplify.' }, { status: 401, headers: H });
      }
      // No session cookie on this path — fetch metadata fresh from Clerk.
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
        return NextResponse.json({ error: 'SIGN_IN_REQUIRED', message: 'Sign in to use AI Simplify.' }, { status: 401, headers: H });
      }
      const meta = (session.sessionClaims?.publicMetadata ?? {}) as Record<string, unknown>;
      isPro = meta.isPro === true;
      plan = meta.plan;
      // sessionClaims is a cached JWT snapshot — a recent upgrade can still
      // read as false here until the token refreshes. Trust a positive
      // claim immediately; double-check a negative one before rate-limiting
      // someone who's actually Pro. Also re-fetch if `plan` itself is
      // missing from the claim (e.g. a JWT template that doesn't forward
      // it) so a DSA licence can't slip through as unrestricted just
      // because the cached claim is incomplete.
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

    // DSA licences may only Simplify reading material, never their own
    // writing — enforced here, not just by hiding the button, since the
    // client's declared context can't be trusted to be honest on its own.
    if (isDsaPlan(plan) && context !== 'reader') {
      return NextResponse.json(
        {
          error: 'DSA_RESTRICTED',
          message: 'Simplify isn’t available on your own writing on a DSA licence — only on imported or pasted reading material.',
        },
        { status: 403, headers: H }
      );
    }

    // 3) provider + key
    const candidates = providers();
    if (candidates.length === 0) {
      return NextResponse.json(
        { error: 'NO_PROVIDER_KEY' },
        { status: 500, headers: H }
      );
    }

    // 4) Rate limiting — Pro accounts are unlimited. Free accounts get
    // FREE_SIMPLIFY_LIMIT/day, tracked per userId in Supabase (not memory,
    // so it's enforced consistently across serverless instances). The slot
    // is claimed atomically up front — check-and-increment in one DB call —
    // so concurrent requests from the same user can't all read the same
    // under-the-limit count and race past it. If the AI call fails after
    // the slot is claimed, it's refunded below so a provider hiccup doesn't
    // cost the user one of their daily uses.
    const today = todayStr();
    let usageCount = 0;
    const db = !isPro ? createSupabaseServerClient() : null;

    if (db) {
      const { data: claimed, error: claimErr } = await db.rpc('try_increment_simplify_usage', {
        p_user_id: userId,
        p_date: today,
        p_limit: FREE_SIMPLIFY_LIMIT,
      });

      if (claimErr) {
        console.error('[simplify] usage claim error:', claimErr);
        return NextResponse.json({ error: 'INTERNAL' }, { status: 500, headers: H });
      }

      if (typeof claimed !== 'number') {
        return NextResponse.json(
          {
            error: `Daily limit reached (${FREE_SIMPLIFY_LIMIT}/${FREE_SIMPLIFY_LIMIT}). Try again tomorrow or upgrade to Pro for unlimited use.`,
            usage: { count: FREE_SIMPLIFY_LIMIT, limit: FREE_SIMPLIFY_LIMIT, isPro: false },
          },
          { status: 429, headers: H }
        );
      }

      usageCount = claimed;
    }

    // 6) upstream call (fetch) — try each provider in turn until one works
    const payload = (model: string) => ({
      model,
      temperature: 0.2,
      messages: [
        { role: 'system', content: isSchoolMode ? SCHOOL_SYSTEM_PROMPT : SYSTEM_PROMPT },
        { role: 'user', content: text },
      ],
    });

    let lastFailure: { status: number; statusText: string; detail: any } | null = null;

    for (const sel of candidates) {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${sel.key}`,
        'Content-Type': 'application/json',
      };
      if (sel.provider === 'openrouter') {
        headers['HTTP-Referer'] = getSiteOrigin();
        headers['X-Title'] = 'DyslexiaWrite';
      }

      let upstream: Response;
      try {
        upstream = await fetch(sel.url, { method: 'POST', headers, body: JSON.stringify(payload(sel.model)) });
      } catch (fetchErr: any) {
        console.error(`[simplify] ${sel.provider} network error:`, fetchErr?.message || fetchErr);
        lastFailure = { status: 502, statusText: 'Network error', detail: fetchErr?.message || 'fetch failed' };
        continue;
      }

      const ctype = upstream.headers.get('content-type') || '';
      const raw = await upstream.text();
      const data = ctype.includes('application/json')
        ? (() => { try { return JSON.parse(raw); } catch { return { raw }; } })()
        : { raw };

      if (!upstream.ok) {
        console.error(`[simplify] ${sel.provider} request failed`, upstream.status, JSON.stringify(data).slice(0, 500));
        lastFailure = { status: upstream.status, statusText: upstream.statusText, detail: data };
        continue; // try the next provider, if any
      }

      const simplified =
        data?.choices?.[0]?.message?.content ??
        data?.choices?.[0]?.message?.text ??
        data?.choices?.[0]?.text ?? '';

      if (!simplified || !String(simplified).trim()) {
        console.error(`[simplify] ${sel.provider} returned empty content`, data);
        lastFailure = { status: 502, statusText: 'Empty response', detail: 'Provider returned no content' };
        continue;
      }

      return NextResponse.json(
        {
          simplifiedText: String(simplified).trim(),
          usage: { count: isPro ? 0 : usageCount, limit: FREE_SIMPLIFY_LIMIT, isPro },
        },
        { headers: H }
      );
    }

    // Every provider failed after the slot was already claimed above —
    // refund it so this doesn't cost the user one of their daily uses.
    if (db) {
      void db.rpc('refund_simplify_usage', { p_user_id: userId, p_date: today });
    }

    return NextResponse.json(
      {
        error: 'PROVIDER_ERROR',
        providerStatus: lastFailure?.status ?? 502,
        providerStatusText: lastFailure?.statusText ?? 'Unknown error',
        detail: lastFailure?.detail,
      },
      { status: 502, headers: H }
    );
  } catch (e: any) {
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500, headers: H });
  }
}

export function GET() {
  return NextResponse.json({ message: 'Simplify API is working' }, { headers: { 'Cache-Control': 'no-store' } });
}
