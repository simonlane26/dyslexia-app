'use client';

import {
  Mic,
  MicOff,
  BookOpen,
  Book,
  Sparkles,
  Download,
  Save,
  FileText,
  ChevronDown,
  Edit3,
  Volume2,
  MoreHorizontal,
  MessageSquare,
  Settings,
  Brain,
  Star,
  SpellCheck,
} from 'lucide-react';
import { ModernButton } from './ModernButton';
import { ExportPDFButton } from './ExportPDFButton';
import { ExportMP3Button } from './ExportMP3Button';
import { ExportDOCXButton } from './ExportDOCXButton';
import { useState, useEffect } from 'react';
import type { CopyMap } from '@/lib/schoolCopy';
import { useT } from '@/lib/i18n';

interface Theme {
  bg: string;
  text: string;
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
}

interface FixedToolbarProps {
  // Left side - Writing tools
  isListening: boolean;
  onDictateToggle: () => void;
  onReadAloud: () => void;
  onSimplify: () => void;
  loading: boolean;
  onRewrite: () => void;
  aiFeaturesEnabled: boolean;
  dsaMode?: boolean;
  grammarCheckEnabled: boolean;
  onGrammarCheckToggle: () => void;
  isPro: boolean;
  onUpgradeClick: () => void;
  coachPanelOpen: boolean;
  onCoachPanelToggle: () => void;
  agentOpen: boolean;
  onAgentToggle: () => void;
  accessibilityPanelOpen: boolean;
  onAccessibilityPanelToggle: () => void;
  onVocabToggle: () => void;
  onReadWithSupport: () => void;

  // Right side - Document actions
  isSaving: boolean;
  onSave: () => void;
  lastSaved: number | null;
  text: string;
  documentTitle: string;
  onCompare: () => void;
  simplifiedText: string;

  // Theme
  theme: Theme;
  darkMode: boolean;

  // School Mode
  copy: CopyMap;
  isSchoolMode: boolean;
}

export function FixedToolbar({
  isListening,
  onDictateToggle,
  onReadAloud,
  onSimplify,
  loading,
  onRewrite,
  aiFeaturesEnabled,
  dsaMode = false,
  grammarCheckEnabled,
  onGrammarCheckToggle,
  isPro,
  onUpgradeClick,
  coachPanelOpen,
  onCoachPanelToggle,
  agentOpen,
  onAgentToggle,
  accessibilityPanelOpen,
  onAccessibilityPanelToggle,
  onVocabToggle,
  onReadWithSupport,
  isSaving,
  onSave,
  lastSaved,
  text,
  documentTitle,
  onCompare,
  simplifiedText,
  theme,
  darkMode,
  copy,
  isSchoolMode,
}: FixedToolbarProps) {
  const t = useT();
  // Start as 'full' to match SSR, then load from localStorage after mount
  const [toolbarState, setToolbarState] = useState<'full' | 'collapsed' | 'focus'>('full');

  useEffect(() => {
    const stored = localStorage.getItem('dw-toolbar-state') as 'full' | 'collapsed' | 'focus';
    if (stored === 'collapsed' || stored === 'focus') setToolbarState(stored);
  }, []);

  function setTbState(s: 'full' | 'collapsed' | 'focus') {
    setToolbarState(s);
    localStorage.setItem('dw-toolbar-state', s);
  }

  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      setTbState(toolbarState === 'focus' ? 'collapsed' : toolbarState === 'collapsed' ? 'full' : 'full');
    }
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [toolbarState]);

  // One-time feature tips (shown once via localStorage)
  const [showSimplifyTip, setShowSimplifyTip] = useState(false);
  const [showA11yTip, setShowA11yTip] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('dw-tip-simplify')) setShowSimplifyTip(true);
    if (!localStorage.getItem('dw-tip-a11y')) setShowA11yTip(true);
  }, []);

  function dismissSimplifyTip() {
    setShowSimplifyTip(false);
    localStorage.setItem('dw-tip-simplify', '1');
  }

  function dismissA11yTip() {
    setShowA11yTip(false);
    localStorage.setItem('dw-tip-a11y', '1');
  }

  // Contextual Pro upgrade popover
  const [proPopover, setProPopover] = useState<null | 'rewrite' | 'coach' | 'agent'>(null);

  // Calculate stats for compact display
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(w => w.length > 0).length : 0;

  function getWordMessage(count: number): string {
    if (count === 0) return t('wordcount.start');
    if (count <= 30) return t('wordcount.great', { n: count });
    if (count <= 100) return t('wordcount.going', { n: count });
    if (count <= 300) return t('wordcount.nice', { n: count });
    if (count <= 600) return t('wordcount.strong', { n: count });
    return t('wordcount.keep', { n: count.toLocaleString() });
  }

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [exportExpanded, setExportExpanded] = useState(false);

  const tbTransition = 'max-height 0.32s ease, opacity 0.25s ease, padding 0.32s ease';

  // Three quiet weight tiers instead of one uniform button style, so the eye
  // isn't asked to treat every action as equally important. Save is the one
  // filled, high-contrast button — everything else is outline or muted text.
  // Every interactive/active state routes through the one brand accent
  // (amber — same hue as the logo mark) rather than a mix of blue/purple/green.
  const ACCENT = '#d97706';
  type Weight = 'bold' | 'soft' | 'ghost' | 'filled';
  function tierStyle(weight: Weight, active: boolean): React.CSSProperties {
    if (active) {
      return {
        backgroundColor: ACCENT,
        color: '#ffffff',
        border: '1.5px solid transparent',
      };
    }
    switch (weight) {
      case 'filled':
        return {
          backgroundColor: ACCENT,
          color: '#ffffff',
          border: '1.5px solid transparent',
        };
      case 'bold':
        return {
          backgroundColor: 'transparent',
          color: theme.text,
          border: `1.5px solid ${darkMode ? 'rgba(255,255,255,0.32)' : 'rgba(17,24,39,0.32)'}`,
        };
      case 'soft':
        return {
          backgroundColor: 'transparent',
          color: theme.text,
          opacity: 0.8,
          border: `1px solid ${darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(17,24,39,0.14)'}`,
        };
      case 'ghost':
      default:
        return {
          backgroundColor: 'transparent',
          color: theme.text,
          opacity: 0.65,
          border: '1.5px solid transparent',
        };
    }
  }

  function ToolbarButton({
    weight,
    active = false,
    disabled = false,
    onClick,
    title,
    icon,
    label,
    pro = false,
  }: {
    weight: Weight;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
    title: string;
    icon?: React.ReactNode;
    label: string;
    pro?: boolean;
  }) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={title}
        style={{
          ...tierStyle(weight, active),
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 16px',
          borderRadius: '10px',
          fontSize: '14px',
          fontWeight: weight === 'bold' || active || weight === 'filled' ? 600 : 500,
          fontFamily: 'inherit',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.45 : (tierStyle(weight, active).opacity ?? 1),
          whiteSpace: 'nowrap',
          transition: 'background-color 0.15s, border-color 0.15s, opacity 0.15s',
        }}
      >
        {pro && !active && <Star size={11} style={{ flexShrink: 0 }} />}
        {icon}
        {label}
      </button>
    );
  }

  function MoreMenuItem({
    icon,
    label,
    onClick,
    active = false,
    disabled = false,
    pro = false,
    trailing,
    theme: itemTheme,
  }: {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    active?: boolean;
    disabled?: boolean;
    pro?: boolean;
    trailing?: React.ReactNode;
    theme: Theme;
  }) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          width: '100%',
          padding: '10px 10px',
          borderRadius: '8px',
          border: 'none',
          backgroundColor: active ? `${itemTheme.primary}1a` : 'transparent',
          color: active ? itemTheme.primary : itemTheme.text,
          fontFamily: 'inherit',
          fontSize: '14px',
          fontWeight: active ? 600 : 500,
          textAlign: 'left',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.4 : 1,
        }}
        onMouseEnter={(e) => { if (!disabled && !active) e.currentTarget.style.backgroundColor = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'; }}
        onMouseLeave={(e) => { if (!disabled && !active) e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        <span style={{ display: 'flex', flexShrink: 0 }}>{icon}</span>
        <span style={{ flex: 1 }}>{label}</span>
        {pro && <Star size={12} style={{ flexShrink: 0, opacity: 0.7 }} />}
        {trailing}
      </button>
    );
  }

  return (
    <div
      style={{
        position: 'sticky',
        top: '56px',
        zIndex: 20,
        backgroundColor: theme.surface,
        borderBottom: `1px solid ${theme.border}`,
        letterSpacing: '0.02em',
      }}
    >
      {/* ── FULL TOOLBAR ──────────────────────────────────────────────────────── */}
      <div style={{
        maxHeight: toolbarState === 'full' ? '200px' : 0,
        opacity: toolbarState === 'full' ? 1 : 0,
        // visible when full so popovers aren't clipped; hidden during animation/collapse
        overflow: toolbarState === 'full' ? 'visible' : 'hidden',
        transition: tbTransition,
        padding: toolbarState === 'full' ? '10px 16px' : '0 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        gap: '16px',
        flexWrap: 'wrap',
      }}>
      {/* Left side — three quiet groups: write, read, dictate/save/more */}
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>

        {/* Write */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <ToolbarButton
            weight="bold"
            disabled={!text.trim() || !aiFeaturesEnabled}
            onClick={onRewrite}
            title={!aiFeaturesEnabled ? (dsaMode ? 'Not available on a DSA licence' : 'AI features are turned off in Settings') : isPro ? 'Rewrite selected sentence with multiple tones' : 'Rewrite — Simpler mode free (3/day)'}
            icon={<Edit3 size={15} />}
            label={t('toolbar.rewrite')}
          />

          <div style={{ position: 'relative' }}>
            <ToolbarButton
              weight="bold"
              disabled={loading || !text.trim() || !aiFeaturesEnabled}
              onClick={() => { onSimplify(); dismissSimplifyTip(); }}
              title={!aiFeaturesEnabled ? (dsaMode ? 'Not available on your own writing on a DSA licence — use the reading material box below' : 'AI features are turned off in Settings') : 'Simplify text'}
              icon={<Sparkles size={15} />}
              label={copy.simplifyLabel}
            />
            {showSimplifyTip && (
              <FeatureTip
                message={t('tip.simplify')}
                onDismiss={dismissSimplifyTip}
                gotItLabel={t('tip.gotIt')}
              />
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <ToolbarButton
              weight="soft"
              active={coachPanelOpen}
              pro={!isPro}
              disabled={isPro && !aiFeaturesEnabled}
              onClick={() => isPro ? onCoachPanelToggle() : setProPopover(proPopover === 'coach' ? null : 'coach')}
              title={isPro && !aiFeaturesEnabled ? (dsaMode ? 'Not available on a DSA licence' : 'AI features are turned off in Settings') : isPro ? `Toggle ${copy.aiCoachLabel} panel` : `${copy.aiCoachLabel} — Pro feature`}
              icon={<Brain size={15} />}
              label={copy.aiCoachButton}
            />
            {proPopover === 'coach' && (
              <ProUpgradePopover
                message={t('pro.coachDesc')}
                onUpgrade={() => { setProPopover(null); onUpgradeClick(); }}
                onDismiss={() => setProPopover(null)}
                unlockLabel={t('pro.unlock')}
                laterLabel={t('pro.later')}
                darkMode={darkMode}
              />
            )}
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '32px', backgroundColor: theme.border, opacity: 0.5 }} />

        {/* Read */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <ToolbarButton
            weight="soft"
            onClick={onReadAloud}
            title="Read text aloud"
            icon={<Volume2 size={15} />}
            label={t('toolbar.readAloud')}
          />
          <ToolbarButton
            weight="soft"
            active={grammarCheckEnabled}
            onClick={onGrammarCheckToggle}
            title="Check spelling and grammar as you type"
            icon={<SpellCheck size={15} />}
            label={t('toolbar.spellCheck')}
          />
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '32px', backgroundColor: theme.border, opacity: 0.5 }} />

        {/* Dictate / Save / More */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <ToolbarButton
            weight="ghost"
            active={isListening}
            onClick={onDictateToggle}
            title="Toggle dictation (Ctrl+D)"
            icon={isListening ? <MicOff size={15} /> : <Mic size={15} />}
            label={t('toolbar.dictate')}
          />

          <ToolbarButton
            weight="filled"
            disabled={isSaving}
            onClick={onSave}
            title="Save document (Ctrl+S)"
            icon={<Save size={15} />}
            label={isSaving ? t('toolbar.saving') : t('toolbar.save')}
          />

          <div style={{ position: 'relative' }}>
            <ToolbarButton
              weight="ghost"
              active={moreMenuOpen}
              onClick={() => setMoreMenuOpen(!moreMenuOpen)}
              title="More tools"
              icon={<MoreHorizontal size={16} />}
              label="More"
            />
            {showA11yTip && (
              <FeatureTip
                message={t('tip.accessibility')}
                onDismiss={dismissA11yTip}
                gotItLabel={t('tip.gotIt')}
              />
            )}

            {moreMenuOpen && (
              <>
                <div
                  style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 30 }}
                  onClick={() => { setMoreMenuOpen(false); setExportExpanded(false); }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    backgroundColor: theme.surface,
                    border: `1px solid ${theme.border}`,
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
                    padding: '8px',
                    minWidth: '220px',
                    zIndex: 31,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  <MoreMenuItem
                    icon={<MessageSquare size={16} />}
                    label={t('toolbar.mentor')}
                    pro={!isPro}
                    onClick={() => {
                      setMoreMenuOpen(false);
                      isPro ? onAgentToggle() : onUpgradeClick();
                    }}
                    active={agentOpen}
                    theme={theme}
                  />
                  <MoreMenuItem
                    icon={<BookOpen size={16} />}
                    label="Memory read"
                    onClick={() => { setMoreMenuOpen(false); onReadWithSupport(); }}
                    theme={theme}
                  />
                  <MoreMenuItem
                    icon={<Book size={16} />}
                    label="Vocabulary"
                    onClick={() => { setMoreMenuOpen(false); onVocabToggle(); }}
                    theme={theme}
                  />
                  <MoreMenuItem
                    icon={<FileText size={16} />}
                    label={t('toolbar.compare')}
                    pro={!isPro}
                    disabled={isPro && !simplifiedText}
                    onClick={() => {
                      if (!isPro) { setMoreMenuOpen(false); onUpgradeClick(); return; }
                      setMoreMenuOpen(false);
                      onCompare();
                    }}
                    theme={theme}
                  />
                  <MoreMenuItem
                    icon={<Download size={16} />}
                    label={t('toolbar.export')}
                    onClick={() => setExportExpanded(!exportExpanded)}
                    trailing={<ChevronDown size={13} style={{ transform: exportExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />}
                    theme={theme}
                  />
                  {exportExpanded && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '4px 4px 4px 30px' }}>
                      <ExportPDFButton text={text} simplifiedText={simplifiedText} documentTitle={documentTitle} isPro={isPro} />
                      <ExportMP3Button text={text} documentTitle={documentTitle} isPro={isPro} />
                      <ExportDOCXButton text={text} simplifiedText={simplifiedText} documentTitle={documentTitle} enabled={isPro} />
                    </div>
                  )}
                  <div style={{ height: '1px', backgroundColor: theme.border, opacity: 0.5, margin: '4px 0' }} />
                  <MoreMenuItem
                    icon={<Settings size={16} />}
                    label="Settings"
                    onClick={() => { setMoreMenuOpen(false); onAccessibilityPanelToggle(); dismissA11yTip(); }}
                    active={accessibilityPanelOpen}
                    theme={theme}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right side — word count + saved */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', paddingBottom: '2px' }}>
        <span
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: theme.text,
            opacity: 0.7,
            letterSpacing: '0.01em',
          }}
        >
          {getWordMessage(wordCount)}
        </span>
        {lastSaved && (
          <span style={{ fontSize: '11px', color: theme.text, opacity: 0.5 }}>
            {t('wordcount.saved')} {new Date(lastSaved).toLocaleTimeString()}
          </span>
        )}
        <button
          type="button"
          onClick={() => setTbState('collapsed')}
          title="Collapse toolbar"
          style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px',
            color: darkMode ? '#555' : '#ccc', fontSize: 11, lineHeight: 1,
            marginTop: 2,
          }}
        >▲</button>
      </div>
      </div>{/* end full toolbar */}

      {/* ── COLLAPSED MINI BAR ─────────────────────────────────────────────────── */}
      <div style={{
        maxHeight: toolbarState === 'collapsed' ? '46px' : 0,
        opacity: toolbarState === 'collapsed' ? 1 : 0,
        overflow: 'hidden',
        transition: tbTransition,
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '7px 12px',
        }}>
          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            <ModernButton variant="secondary" size="sm" onClick={onSimplify} disabled={loading || !text.trim() || !aiFeaturesEnabled}>
              <Sparkles size={14} /> {copy.simplifyLabel}
            </ModernButton>
            <ModernButton variant="secondary" size="sm" onClick={onReadAloud}>
              {t('toolbar.readAloud')}
            </ModernButton>
            <ModernButton variant={isListening ? 'primary' : 'secondary'} size="sm" onClick={onDictateToggle}>
              {isListening ? <MicOff size={12} /> : <Mic size={12} />}
              {t('toolbar.dictate')}
            </ModernButton>
            <ModernButton variant="accent" size="sm" onClick={onSave} disabled={isSaving}>
              <Save size={12} />
              {isSaving ? t('toolbar.saving') : t('toolbar.save')}
            </ModernButton>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setTbState('focus')}
              title="Focus mode"
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 11, color: darkMode ? '#555' : '#bbb', padding: '2px 4px',
              }}
            >Focus</button>
            <button
              type="button"
              onClick={() => setTbState('full')}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: 'none', border: `1px solid ${darkMode ? '#444' : '#e0e0e0'}`,
                borderRadius: 6, cursor: 'pointer', padding: '3px 10px',
                fontSize: 11, color: darkMode ? '#888' : '#888',
              }}
            >
              <span style={{ letterSpacing: '0.15em' }}>•••</span> all tools ▼
            </button>
          </div>
        </div>
      </div>

      {/* ── FOCUS STRIP ────────────────────────────────────────────────────────── */}
      <div
        onClick={() => setTbState('collapsed')}
        style={{
          maxHeight: toolbarState === 'focus' ? '30px' : 0,
          opacity: toolbarState === 'focus' ? 1 : 0,
          overflow: 'hidden',
          transition: tbTransition,
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <span style={{ fontSize: 11, color: darkMode ? '#555' : '#bbb', padding: '5px 0', userSelect: 'none' }}>
          tap to show tools · <kbd style={{
            padding: '1px 5px', border: `1px solid ${darkMode ? '#444' : '#e0e0e0'}`,
            borderRadius: 3, fontSize: 10, fontFamily: 'monospace',
            color: darkMode ? '#555' : '#bbb',
          }}>Esc</kbd> to exit focus mode
        </span>
      </div>

    </div>
  );
}

function FeatureTip({ message, onDismiss, gotItLabel = 'Got it' }: { message: string; onDismiss: () => void; gotItLabel?: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: '#1e293b',
        color: '#f8fafc',
        borderRadius: '10px',
        padding: '10px 14px',
        fontSize: '13px',
        lineHeight: '1.5',
        maxWidth: '260px',
        whiteSpace: 'normal',
        boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
        zIndex: 50,
        textAlign: 'center',
      }}
    >
      <div style={{ marginBottom: '8px' }}>{message}</div>
      <button
        type="button"
        onClick={onDismiss}
        style={{
          backgroundColor: 'rgba(255,255,255,0.15)',
          border: '1px solid rgba(255,255,255,0.25)',
          borderRadius: '6px',
          color: '#f8fafc',
          fontSize: '12px',
          fontWeight: 600,
          padding: '4px 12px',
          cursor: 'pointer',
        }}
      >
        {gotItLabel}
      </button>
      {/* Arrow */}
      <div
        style={{
          position: 'absolute',
          top: '-6px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 0,
          height: 0,
          borderLeft: '6px solid transparent',
          borderRight: '6px solid transparent',
          borderBottom: '6px solid #1e293b',
        }}
      />
    </div>
  );
}

function ProUpgradePopover({
  message,
  onUpgrade,
  onDismiss,
  darkMode,
  unlockLabel = 'Unlock with Pro →',
  laterLabel = 'Maybe later',
}: {
  message: string;
  onUpgrade: () => void;
  onDismiss: () => void;
  darkMode: boolean;
  unlockLabel?: string;
  laterLabel?: string;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: darkMode ? '#1e293b' : '#ffffff',
        border: `1px solid ${darkMode ? 'rgba(217,140,43,0.4)' : 'rgba(217,140,43,0.25)'}`,
        borderRadius: '12px',
        padding: '14px 16px',
        fontSize: '13px',
        lineHeight: '1.5',
        width: '220px',
        boxShadow: '0 6px 20px rgba(0,0,0,0.18)',
        zIndex: 50,
        textAlign: 'center',
        color: darkMode ? '#f8fafc' : '#1e293b',
      }}
    >
      <div style={{ marginBottom: '12px' }}>{message}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <button
          type="button"
          onClick={onUpgrade}
          style={{
            background: 'linear-gradient(135deg, #D98C2B 0%, #B06F1D 100%)',
            border: 'none',
            borderRadius: '8px',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: 700,
            padding: '8px 12px',
            cursor: 'pointer',
          }}
        >
          {unlockLabel}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          style={{
            background: 'transparent',
            border: 'none',
            color: darkMode ? 'rgba(248,250,252,0.5)' : '#94a3b8',
            fontSize: '12px',
            cursor: 'pointer',
            padding: '2px',
          }}
        >
          {laterLabel}
        </button>
      </div>
      {/* Arrow */}
      <div
        style={{
          position: 'absolute',
          top: '-6px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 0,
          height: 0,
          borderLeft: '6px solid transparent',
          borderRight: '6px solid transparent',
          borderBottom: `6px solid ${darkMode ? '#1e293b' : '#ffffff'}`,
        }}
      />
    </div>
  );
}
