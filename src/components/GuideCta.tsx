'use client';

import Link from 'next/link';
import { landing } from '@/lib/landingTheme';
import { chromeWebStoreUrl } from '@/lib/chromeExtension';

interface GuideCtaProps {
  slug: string;
  variant: 'top' | 'bottom';
  text?: string;
}

// Fires a GA4/GTM event on click (via the dataLayer already set up in
// src/app/layout.tsx) so top vs bottom, and sign-up vs extension, can be
// compared per guide — not just counted as generic traffic to /sign-up.
function track(slug: string, position: 'top' | 'bottom', target: 'signup' | 'extension') {
  try {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({ event: 'guide_cta_click', guide_slug: slug, cta_position: position, cta_target: target });
  } catch {
    // analytics must never break navigation
  }
}

export function GuideCta({ slug, variant, text }: GuideCtaProps) {
  const signUpHref = `/sign-up?utm_source=guides&utm_medium=cta_${variant}&utm_campaign=${slug}`;
  const chromeHref = chromeWebStoreUrl(`guides_${variant}`);

  if (variant === 'top') {
    return (
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '16px',
          padding: '12px 16px',
          borderRadius: '10px',
          backgroundColor: landing.bgAlt,
          border: `1px solid ${landing.line}`,
          marginBottom: '32px',
          fontSize: '14px',
        }}
      >
        <span style={{ color: landing.inkMuted }}>{text ?? 'Want to try this yourself?'}</span>
        <Link
          href={signUpHref}
          onClick={() => track(slug, 'top', 'signup')}
          style={{ fontWeight: 700, color: landing.amberDark, textDecoration: 'none' }}
        >
          Start free →
        </Link>
        <a
          href={chromeHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(slug, 'top', 'extension')}
          style={{ fontWeight: 600, color: landing.teal, textDecoration: 'none' }}
        >
          Add to Chrome →
        </a>
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: '48px',
        padding: '28px 30px',
        borderRadius: '16px',
        backgroundColor: landing.amberTint,
        textAlign: 'center',
      }}
    >
      <p style={{ fontSize: '15px', color: landing.ink, marginBottom: '16px', fontWeight: 600 }}>
        {text ?? 'Want to try the tools mentioned here?'}
      </p>
      <Link
        href={signUpHref}
        onClick={() => track(slug, 'bottom', 'signup')}
        style={{
          display: 'inline-block',
          padding: '12px 26px',
          borderRadius: '24px',
          background: landing.amber,
          color: '#fff',
          fontWeight: 700,
          fontSize: '14px',
          textDecoration: 'none',
        }}
      >
        Start free — no card needed
      </Link>
      <div style={{ marginTop: '12px' }}>
        <a
          href={chromeHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(slug, 'bottom', 'extension')}
          style={{ fontSize: '13px', fontWeight: 600, color: landing.teal, textDecoration: 'none' }}
        >
          Or Add to Chrome →
        </a>
      </div>
    </div>
  );
}
