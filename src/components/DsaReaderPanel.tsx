'use client';

import { useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import { Card } from './Card';
import { ModernButton } from './ModernButton';

interface DsaReaderPanelProps {
  text: string;
  onTextChange: (text: string) => void;
  simplifiedText: string;
  onSimplifiedTextChange: (text: string) => void;
}

// A DSA licence may use Simplify on reading material, but not on the
// student's own writing (see /api/simplify's `context` check). This panel
// is deliberately a separate box from the main document editor — pasted or
// imported text here is never saved as part of the document — so the
// boundary the licence depends on is visible in the product, not just
// enforced invisibly on the server.
//
// This can't stop someone pasting their own draft in here instead of
// typing it in the editor; that limit is disclosed to SLC rather than
// solved, since the server has no way to tell who authored a piece of text.
export function DsaReaderPanel({ text, onTextChange, simplifiedText, onSimplifiedTextChange }: DsaReaderPanelProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const simplify = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/simplify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), context: 'reader' }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.message || data?.error || `Server error (${res.status}).`);
        return;
      }
      onSimplifiedTextChange(data?.simplifiedText || '');
    } catch (e: any) {
      setError(`Network error: ${e?.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-6">
      <div style={{ padding: '24px', border: '1px solid #e5e7eb', borderRadius: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <BookOpen size={20} style={{ color: '#2563eb' }} />
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Reading material</h2>
        </div>
        <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '14px', lineHeight: 1.5 }}>
          Paste or import something to read here — a web page, an email, a handout. Simplify works in this box.
          It isn’t part of your document and isn’t saved. On a DSA licence, Simplify isn’t available in your own writing below.
        </p>
        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Paste text you want to read here…"
          style={{
            width: '100%',
            minHeight: '140px',
            padding: '12px',
            borderRadius: '10px',
            border: '1px solid #d1d5db',
            fontSize: '15px',
            lineHeight: 1.6,
            resize: 'vertical',
          }}
        />
        <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
          <ModernButton variant="secondary" size="sm" onClick={simplify} disabled={loading || !text.trim()}>
            <Sparkles size={15} />
            {loading ? 'Simplifying…' : 'Simplify'}
          </ModernButton>
          {(text || simplifiedText) && (
            <ModernButton
              variant="ghost"
              size="sm"
              onClick={() => {
                onTextChange('');
                onSimplifiedTextChange('');
                setError(null);
              }}
            >
              Clear
            </ModernButton>
          )}
        </div>
        {error && (
          <p style={{ color: '#dc2626', fontSize: '13px', marginTop: '10px' }}>{error}</p>
        )}
        {simplifiedText && (
          <div style={{ marginTop: '16px', padding: '14px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
              Simplified
            </div>
            <p style={{ fontSize: '15px', lineHeight: 1.7, color: '#14532d', whiteSpace: 'pre-wrap' }}>{simplifiedText}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
