import 'server-only';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { buildDsaEnquiryNotification, buildDsaEnquiryConfirmation } from '@/lib/email/dsaEnquiryEmail';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['student', 'assessor', 'disability_service', 'parent_guardian', 'other'] as const;

// ---------- simple in-memory rate limit (resets on deploy) — no CAPTCHA, matches the other lead forms
const submissionsByIp = new Map<string, { count: number; windowStart: number }>();
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_PER_WINDOW = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = submissionsByIp.get(ip);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    submissionsByIp.set(ip, { count: 1, windowStart: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

export async function POST(req: NextRequest) {
  const H = { 'Cache-Control': 'no-store' };

  try {
    const body = await req.json().catch(() => null as any);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: H });
    }

    // Honeypot — a real visitor never fills this (hidden on the form)
    if (typeof body.company === 'string' && body.company.trim() !== '') {
      return NextResponse.json({ ok: true }, { status: 200, headers: H });
    }

    const name = String(body.name ?? '').trim().slice(0, 120);
    const email = String(body.email ?? '').trim().toLowerCase();
    const role = ROLES.includes(body.role) ? (body.role as string) : null;
    const institution = String(body.institution ?? '').trim().slice(0, 200) || null;
    const message = String(body.message ?? '').trim().slice(0, 2000) || null;

    if (!name) {
      return NextResponse.json({ error: 'Enter your name.' }, { status: 400, headers: H });
    }
    if (!EMAIL_RE.test(email) || email.length > 254) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400, headers: H });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429, headers: H });
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      console.error('[dsa/enquiry] RESEND_API_KEY is not configured.');
      return NextResponse.json({ error: 'Email sending is not configured yet.' }, { status: 500, headers: H });
    }

    const resend = new Resend(resendKey);
    const from = process.env.RESEND_FROM_EMAIL || 'DyslexiaWrite <results@dyslexiawrite.com>';
    // Where the enquiry notification lands — set this to whichever inbox
    // should handle DSA invoicing. Falls back to the general support
    // address if it isn't configured.
    const notifyTo = process.env.DSA_ENQUIRY_TO_EMAIL || 'support@dyslexiawrite.com';

    const notification = buildDsaEnquiryNotification({ name, email, role, institution, message });
    try {
      await resend.emails.send({
        from,
        to: notifyTo,
        replyTo: email,
        subject: notification.subject,
        text: notification.text,
        html: notification.html,
      });
    } catch (sendErr) {
      console.error('[dsa/enquiry] Resend notify send error:', sendErr);
      return NextResponse.json({ error: 'Could not send your enquiry. Please try again.' }, { status: 502, headers: H });
    }

    // Best-effort confirmation to the enquirer — the notification above is
    // the one that matters, so a failure here doesn't fail the request.
    try {
      const confirmation = buildDsaEnquiryConfirmation({ name });
      await resend.emails.send({
        from,
        to: email,
        subject: confirmation.subject,
        text: confirmation.text,
        html: confirmation.html,
      });
    } catch (confirmErr) {
      console.error('[dsa/enquiry] Resend confirmation send error (non-fatal):', confirmErr);
    }

    return NextResponse.json({ ok: true }, { status: 200, headers: H });
  } catch (err) {
    console.error('[dsa/enquiry] Unexpected error:', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500, headers: H });
  }
}
