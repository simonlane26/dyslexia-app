(() => {
  const PANEL_ID   = 'dw-simplify-panel';
  const OVERLAY_ID = 'dw-progress-overlay';
  const TOGGLE_ID  = 'dw-page-toggle';
  const API_URL    = 'https://www.dyslexiawrite.com/api/simplify-page';

  // ── Right-click selection panel (existing) ─────────────────────────────────

  function removePanel() {
    document.getElementById(PANEL_ID)?.remove();
  }

  function showPanel(html, simplified, original) {
    removePanel();
    const panel = document.createElement('div');
    panel.id = PANEL_ID;
    panel.innerHTML = html;
    Object.assign(panel.style, {
      position: 'fixed', bottom: '24px', right: '24px', zIndex: '2147483647',
      width: '340px', background: 'white', borderRadius: '14px',
      boxShadow: '0 8px 40px rgba(0,0,0,0.18)', fontFamily: 'Arial, sans-serif',
      fontSize: '14px', overflow: 'hidden', border: '1px solid #E6DECB',
    });
    document.body.appendChild(panel);

    panel.querySelector('#dw-close')?.addEventListener('click', removePanel);

    panel.querySelector('#dw-copy')?.addEventListener('click', () => {
      navigator.clipboard.writeText(simplified).then(() => {
        const btn = panel.querySelector('#dw-copy');
        if (btn) { btn.textContent = 'Copied!'; btn.style.background = '#16a34a'; }
        setTimeout(() => { if (btn) { btn.textContent = 'Copy'; btn.style.background = '#D98C2B'; } }, 2000);
      });
    });

    panel.querySelector('#dw-replace')?.addEventListener('click', () => {
      const active = document.activeElement;
      if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) {
        const start = active.selectionStart, end = active.selectionEnd;
        active.value = active.value.slice(0, start) + simplified + active.value.slice(end);
        active.selectionStart = active.selectionEnd = start + simplified.length;
        active.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (active?.isContentEditable) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount) {
          sel.deleteFromDocument();
          sel.getRangeAt(0).insertNode(document.createTextNode(simplified));
          sel.collapseToEnd();
        }
      } else {
        navigator.clipboard.writeText(simplified);
      }
      removePanel();
    });
  }

  // ── Page simplification ─────────────────────────────────────────────────────

  const pageState = {
    hasRun: false,
    isShowingSimplified: true,
    blocks: [], // { element, originalHTML, simplifiedText }
  };

  function detectPageType() {
    const url = location.href.toLowerCase();
    const sample = (document.body.innerText || '').toLowerCase().slice(0, 5000);
    if (url.includes('gov.uk') || url.includes('.gov.') || url.includes('council.')) return 'government';
    if (url.includes('nhs.uk') || sample.includes('your gp') || sample.includes('prescription')) return 'medical';
    if (sample.includes('tenancy') || sample.includes('section 21') || sample.includes('landlord')) return 'legal';
    if (sample.includes('apr') || sample.includes('mortgage') || sample.includes('interest rate')) return 'financial';
    return 'general';
  }

  function needsSimplification(text) {
    const words = text.split(/\s+/).filter(w => w.length > 0);
    if (words.length < 8) return false;
    const avgWordLen = words.reduce((s, w) => s + w.replace(/[^a-zA-Z]/g, '').length, 0) / words.length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 5);
    const avgSentLen = words.length / Math.max(sentences.length, 1);
    return avgWordLen > 5.5 || avgSentLen > 16;
  }

  // Combined selector for every platform's compose box (defined further
  // down as COMPOSE_SELECTORS) plus any generic editable region — "simplify
  // this page" should never pick up a draft the person hasn't sent yet,
  // regardless of which site it's on or who's using the extension.
  function composeExclusionSelector() {
    const platformSelectors = Object.values(COMPOSE_SELECTORS).join(', ');
    return `${platformSelectors}, [contenteditable="true"], [contenteditable=""], textarea`;
  }

  function findTextBlocks() {
    const seen = new Set();
    const blocks = [];
    const excludeSelector = composeExclusionSelector();
    document.querySelectorAll('p, li, h2, h3, h4, td, th, blockquote, dd, figcaption').forEach(el => {
      if (seen.has(el)) return;
      if (el.dataset.dwProcessed) return;
      if (el.closest('script, style, code, pre, nav, header, footer, [role="navigation"], [role="banner"], [role="menubar"], form, noscript')) return;
      if (el.closest(excludeSelector)) return;
      const text = (el.innerText || '').trim();
      if (text.length < 50) return;
      if (!needsSimplification(text)) return;
      seen.add(el);
      blocks.push({ element: el, text, originalHTML: el.innerHTML, simplifiedText: null });
    });
    return blocks;
  }

  function chunkBlocks(blocks) {
    const chunks = [];
    let current = [], wordCount = 0;
    for (const b of blocks) {
      const wc = b.text.split(/\s+/).length;
      if (wordCount + wc > 600 && current.length > 0) {
        chunks.push(current);
        current = [];
        wordCount = 0;
      }
      current.push(b);
      wordCount += wc;
    }
    if (current.length > 0) chunks.push(current);
    return chunks;
  }

  // Cache helpers
  function getCached(key) {
    if (!extOk()) return Promise.resolve(null);
    return new Promise(resolve => chrome.storage.local.get(key, d => resolve(d[key] || null)));
  }
  function setCached(key, value) {
    if (!extOk()) return Promise.resolve();
    return new Promise(resolve => chrome.storage.local.set({ [key]: value }, resolve));
  }
  async function hashText(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async function simplifyChunk(chunk, token, level, pageType) {
    // Check cache first
    const cacheKeys = await Promise.all(chunk.map(b => hashText(b.text + ':level' + level)));
    const cached = await Promise.all(cacheKeys.map(k => getCached('dw_cache_' + k)));

    if (cached.every(Boolean)) return cached;

    // Build marked text for API
    const text = chunk.map((b, i) => `[P${i}]\n${b.text}`).join('\n\n');

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ text, level, pageType }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `API error ${res.status}`);
    }

    const data = await res.json();
    const results = data.simplified || [];

    // Write cache
    await Promise.all(results.map((r, i) => {
      if (r && cacheKeys[i]) return setCached('dw_cache_' + cacheKeys[i], r);
    }));

    return results;
  }

  // ── Progress overlay ────────────────────────────────────────────────────────

  function showOverlay(msg) {
    document.getElementById(OVERLAY_ID)?.remove();
    if (!document.getElementById('dw-anim')) {
      const s = document.createElement('style');
      s.id = 'dw-anim';
      s.textContent = '@keyframes dw-spin{to{transform:rotate(360deg)}} @keyframes dw-fadein{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}';
      document.head.appendChild(s);
    }
    const el = document.createElement('div');
    el.id = OVERLAY_ID;
    Object.assign(el.style, {
      position: 'fixed', top: '16px', right: '16px', zIndex: '2147483647',
      background: 'linear-gradient(135deg,#D98C2B,#B06F1D)', color: 'white',
      padding: '10px 18px', borderRadius: '10px', fontSize: '13px',
      fontFamily: 'Arial, sans-serif', fontWeight: '600',
      boxShadow: '0 4px 20px rgba(0,0,0,0.25)', display: 'flex',
      alignItems: 'center', gap: '10px', animation: 'dw-fadein 0.2s ease',
    });
    el.innerHTML = `<span style="display:inline-block;animation:dw-spin 0.8s linear infinite;font-size:15px;">⟳</span><span id="dw-overlay-msg">${esc(msg)}</span>`;
    document.body.appendChild(el);
  }

  function updateOverlay(msg) {
    const el = document.getElementById('dw-overlay-msg');
    if (el) el.textContent = msg;
  }

  function hideOverlay() {
    document.getElementById(OVERLAY_ID)?.remove();
  }

  // ── Apply / restore simplified text ────────────────────────────────────────

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function applySimplified(block, text) {
    block.simplifiedText = text;
    block.element.dataset.dwProcessed = 'true';
    // Render line breaks as separate spans
    const lines = text.split('\n').filter(l => l.trim());
    if (lines.length > 1) {
      block.element.innerHTML = lines.map(l => `<span style="display:block;margin-bottom:0.4em">${esc(l)}</span>`).join('');
    } else {
      block.element.innerText = text;
    }
    block.element.style.borderLeft = '3px solid #22c55e';
    block.element.style.paddingLeft = '10px';
    block.element.style.transition = 'border-left 0.3s,padding-left 0.3s';
  }

  function restoreOriginal(block) {
    block.element.innerHTML = block.originalHTML;
    block.element.style.borderLeft = '';
    block.element.style.paddingLeft = '';
  }

  // ── Simplified / Original toggle bar ───────────────────────────────────────

  function showToggleBar(blockCount) {
    document.getElementById(TOGGLE_ID)?.remove();

    const bar = document.createElement('div');
    bar.id = TOGGLE_ID;
    Object.assign(bar.style, {
      position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
      zIndex: '2147483647', background: 'white', borderRadius: '28px',
      padding: '6px 8px', boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
      display: 'flex', alignItems: 'center', gap: '4px',
      border: '1px solid #E6DECB', fontFamily: 'Arial, sans-serif',
      animation: 'dw-fadein 0.2s ease',
    });

    bar.innerHTML = `
      <button id="dw-btn-simplified"
        style="padding:7px 16px;border-radius:20px;border:none;background:linear-gradient(135deg,#D98C2B,#B06F1D);color:white;font-size:12px;font-weight:700;cursor:pointer;transition:opacity 0.15s;">
        ✨ Simplified
      </button>
      <button id="dw-btn-original"
        style="padding:7px 16px;border-radius:20px;border:none;background:transparent;color:#9C9686;font-size:12px;font-weight:600;cursor:pointer;transition:opacity 0.15s;">
        Original
      </button>
      <span style="font-size:11px;color:#D6CCB4;padding:0 4px 0 2px;">${blockCount} blocks</span>
      <button id="dw-btn-dismiss"
        style="padding:5px 9px;border-radius:20px;border:none;background:transparent;color:#9C9686;font-size:13px;cursor:pointer;">
        ✕
      </button>
    `;
    document.body.appendChild(bar);

    const BG_ON  = 'padding:7px 16px;border-radius:20px;border:none;background:linear-gradient(135deg,#D98C2B,#B06F1D);color:white;font-size:12px;font-weight:700;cursor:pointer;';
    const BG_OFF = 'padding:7px 16px;border-radius:20px;border:none;background:transparent;color:#9C9686;font-size:12px;font-weight:600;cursor:pointer;';

    document.getElementById('dw-btn-original').addEventListener('click', () => {
      if (!pageState.isShowingSimplified) return;
      pageState.blocks.forEach(b => restoreOriginal(b));
      pageState.isShowingSimplified = false;
      document.getElementById('dw-btn-original').style.cssText = BG_ON;
      document.getElementById('dw-btn-simplified').style.cssText = BG_OFF;
    });

    document.getElementById('dw-btn-simplified').addEventListener('click', () => {
      if (pageState.isShowingSimplified) return;
      pageState.blocks.forEach(b => { if (b.simplifiedText) applySimplified(b, b.simplifiedText); });
      pageState.isShowingSimplified = true;
      document.getElementById('dw-btn-simplified').style.cssText = BG_ON;
      document.getElementById('dw-btn-original').style.cssText = BG_OFF;
    });

    document.getElementById('dw-btn-dismiss').addEventListener('click', () => bar.remove());
  }

  // ── Main page simplify ──────────────────────────────────────────────────────

  async function simplifyPage(token, level) {
    // Re-show if already run
    if (pageState.hasRun) {
      pageState.blocks.forEach(b => { if (b.simplifiedText) applySimplified(b, b.simplifiedText); });
      pageState.isShowingSimplified = true;
      showToggleBar(pageState.blocks.filter(b => b.simplifiedText).length);
      return;
    }

    const blocks = findTextBlocks();
    if (blocks.length === 0) {
      showOverlay('Nothing to simplify on this page.');
      setTimeout(hideOverlay, 3000);
      return;
    }

    const pageType = detectPageType();
    const chunks = chunkBlocks(blocks);
    pageState.blocks = blocks;

    showOverlay(`Simplifying… 0 / ${chunks.length}`);

    let done = 0;
    let simplified = 0;

    await Promise.all(chunks.map(async (chunk) => {
      try {
        const results = await simplifyChunk(chunk, token, level, pageType);
        chunk.forEach((block, j) => {
          if (results[j]) { applySimplified(block, results[j]); simplified++; }
        });
      } catch (e) {
        console.warn('[DyslexiaWrite]', e);
      } finally {
        done++;
        updateOverlay(`Simplifying… ${done} / ${chunks.length}`);
      }
    }));

    pageState.hasRun = true;
    hideOverlay();
    if (simplified > 0) showToggleBar(simplified);
  }

  // ── Read page aloud ─────────────────────────────────────────────────────────

  const READ_BAR_ID = 'dw-read-bar';

  const READ_RATES = [0.75, 1, 1.25, 1.5, 2];

  const readState = {
    active: false,
    paused: false,
    blocks: [],
    index: 0,
    rate: 1,
    highlightedEl: null,
  };

  function isVisible(el) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  }

  // Minimum length a cleaned block must have to count as real prose, not a
  // UI label ("More", a sender name, a timestamp, a kebab-menu glyph).
  const MIN_BLOCK_LENGTH = 25;

  // Emoji, pictographs, and symbol glyphs (star ratings, kebab-menu dots,
  // variation selectors) that speech synthesis mangles — stripped before
  // a block is spoken rather than excluding the whole block, since real
  // prose often has a trailing emoji attached.
  const NOISE_CHARS_RE = /[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{2022}\u{22EE}\u{22EF}]/gu;

  function cleanReadText(raw) {
    const text = (raw || '').replace(NOISE_CHARS_RE, '').replace(/\s{2,}/g, ' ').trim();
    if (text.length < MIN_BLOCK_LENGTH) return null;
    const letters = (text.match(/[a-zA-Z]/g) || []).length;
    if (letters / text.length < 0.4) return null; // mostly symbols/numbers, not prose
    return text;
  }

  // Gmail renders the open email's body inside div.a3s — a long-standing,
  // stable internal class Gmail uses for rendered message content. Scoping
  // to it skips the sender/date header and the per-message toolbar (More,
  // reply, star, labels) that would otherwise get read out line by line.
  function getReadRoots() {
    if (detectPlatform() === 'gmail') {
      const bodies = Array.from(document.querySelectorAll('div.a3s'));
      if (bodies.length > 0) return bodies;
    }
    return [document.body];
  }

  function blocksFromStructure(root) {
    const seen = new Set();
    const blocks = [];
    root.querySelectorAll('h1, h2, h3, h4, p, li, td, th, blockquote, dd, figcaption').forEach(el => {
      if (seen.has(el)) return;
      if (el.closest('script, style, code, pre, nav, header, footer, button, [role="navigation"], [role="banner"], [role="menubar"], [role="toolbar"], [role="button"], form, noscript, [contenteditable="true"]')) return;
      if (!isVisible(el)) return;
      const text = cleanReadText(el.innerText || '');
      if (!text) return;
      seen.add(el);
      blocks.push({ element: el, text });
    });
    return blocks;
  }

  // Plain-text emails (and similarly unstructured content) are often just
  // <br>-separated text with no <p>/<li> wrapping, so the structural pass
  // above finds nothing — fall back to splitting the root's own text by
  // blank lines, highlighting the whole root for the duration of that read.
  function blocksFromPlainText(root) {
    if (!isVisible(root)) return [];
    const raw = root.innerText || '';
    return raw
      .split(/\n\s*\n+/)
      .map(chunk => cleanReadText(chunk))
      .filter(Boolean)
      .map(text => ({ element: root, text }));
  }

  function findReadableBlocks() {
    const blocks = [];
    getReadRoots().forEach(root => {
      const structured = blocksFromStructure(root);
      blocks.push(...(structured.length > 0 ? structured : blocksFromPlainText(root)));
    });
    return blocks;
  }

  function clearReadHighlight() {
    if (readState.highlightedEl) {
      readState.highlightedEl.style.outline = '';
      readState.highlightedEl.style.outlineOffset = '';
      readState.highlightedEl.style.backgroundColor = '';
      readState.highlightedEl = null;
    }
  }

  function highlightReadBlock(el) {
    clearReadHighlight();
    el.style.outline = '2px solid #2F7A6B';
    el.style.outlineOffset = '3px';
    el.style.backgroundColor = 'rgba(14,165,233,0.08)';
    readState.highlightedEl = el;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function removeReadBar() {
    document.getElementById(READ_BAR_ID)?.remove();
  }

  function updateReadBarProgress() {
    const span = document.getElementById('dw-read-progress');
    if (span) span.textContent = `${Math.min(readState.index + 1, readState.blocks.length)} / ${readState.blocks.length}`;
    const pauseBtn = document.getElementById('dw-read-pause');
    if (pauseBtn) pauseBtn.textContent = readState.paused ? '▶' : '⏸';
  }

  function showReadBar() {
    removeReadBar();
    const bar = document.createElement('div');
    bar.id = READ_BAR_ID;
    Object.assign(bar.style, {
      position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
      zIndex: '2147483647', background: 'white', borderRadius: '28px',
      padding: '8px 10px', boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
      display: 'flex', alignItems: 'center', gap: '8px',
      border: '1px solid #E6DECB', fontFamily: 'Arial, sans-serif',
      animation: 'dw-fadein 0.2s ease',
    });
    bar.innerHTML = `
      <span style="font-size:13px;">🔊</span>
      <button id="dw-read-pause" type="button"
        style="width:30px;height:30px;border-radius:50%;border:none;background:linear-gradient(135deg,#2F7A6B,#245F52);color:white;font-size:13px;cursor:pointer;">⏸</button>
      <span id="dw-read-progress" style="font-size:12px;color:#6B6558;min-width:44px;text-align:center;">1 / ${readState.blocks.length}</span>
      <button id="dw-read-speed" type="button" title="Reading speed"
        style="padding:6px 10px;border-radius:20px;border:none;background:#F4EEDE;color:#6B6558;font-size:12px;font-weight:600;cursor:pointer;">${readState.rate}x</button>
      <button id="dw-read-stop" type="button"
        style="padding:6px 14px;border-radius:20px;border:none;background:#F4EEDE;color:#6B6558;font-size:12px;font-weight:600;cursor:pointer;">⏹ Stop</button>
    `;
    document.body.appendChild(bar);

    document.getElementById('dw-read-pause').addEventListener('click', () => {
      if (!readState.active) return;
      if (readState.paused) {
        window.speechSynthesis.resume();
        readState.paused = false;
      } else {
        window.speechSynthesis.pause();
        readState.paused = true;
      }
      updateReadBarProgress();
    });

    document.getElementById('dw-read-speed').addEventListener('click', () => {
      if (!readState.active) return;
      const i = READ_RATES.indexOf(readState.rate);
      readState.rate = READ_RATES[(i + 1) % READ_RATES.length];
      document.getElementById('dw-read-speed').textContent = `${readState.rate}x`;
      if (extOk()) chrome.storage.local.set({ dw_read_rate: readState.rate });
      // Takes effect from the next block — SpeechSynthesisUtterance.rate
      // can't be changed on an utterance that's already speaking.
    });

    document.getElementById('dw-read-stop').addEventListener('click', stopReadPage);
  }

  function stopReadPage() {
    window.speechSynthesis.cancel();
    clearReadHighlight();
    removeReadBar();
    readState.active = false;
    readState.paused = false;
    readState.blocks = [];
    readState.index = 0;
  }

  function speakNextBlock() {
    if (!readState.active) return;
    if (readState.index >= readState.blocks.length) {
      stopReadPage();
      return;
    }
    const block = readState.blocks[readState.index];
    highlightReadBlock(block.element);
    updateReadBarProgress();

    const utter = new SpeechSynthesisUtterance(block.text);
    utter.lang = 'en-GB';
    utter.rate = readState.rate;
    utter.onend = () => {
      if (!readState.active) return;
      readState.index++;
      speakNextBlock();
    };
    utter.onerror = () => {
      if (!readState.active) return;
      readState.index++;
      speakNextBlock();
    };
    window.speechSynthesis.speak(utter);
  }

  function readPageAloud(rate) {
    window.speechSynthesis.cancel();
    clearReadHighlight();

    const blocks = findReadableBlocks();
    if (blocks.length === 0) {
      showOverlay('Nothing readable found on this page.');
      setTimeout(hideOverlay, 3000);
      return;
    }

    readState.active = true;
    readState.paused = false;
    readState.blocks = blocks;
    readState.index = 0;
    readState.rate = READ_RATES.includes(rate) ? rate : 1;

    showReadBar();
    speakNextBlock();
  }

  // ── Message listener (top frame only) ──────────────────────────────────────

  const isTopFrame = window === window.top;

  if (isTopFrame) chrome.runtime.onMessage.addListener((msg) => {

    // Existing: right-click selection simplify
    if (msg.type === 'DW_SIMPLIFY_START') {
      showPanel(`
        <div style="background:linear-gradient(135deg,#D98C2B,#B06F1D);padding:12px 16px;display:flex;align-items:center;justify-content:space-between;">
          <span style="color:white;font-weight:700;font-size:13px;">✨ DyslexiaWrite</span>
          <button id="dw-close" style="background:rgba(255,255,255,0.2);border:none;color:white;border-radius:6px;padding:3px 8px;cursor:pointer;font-size:12px;">✕</button>
        </div>
        <div style="padding:16px;color:#6B6558;font-size:13px;">Simplifying…</div>
      `);
    }

    if (msg.type === 'DW_SIMPLIFY_RESULT') {
      const safe = esc(msg.simplified);
      showPanel(`
        <div style="background:linear-gradient(135deg,#D98C2B,#B06F1D);padding:12px 16px;display:flex;align-items:center;justify-content:space-between;">
          <span style="color:white;font-weight:700;font-size:13px;">✨ DyslexiaWrite</span>
          <button id="dw-close" style="background:rgba(255,255,255,0.2);border:none;color:white;border-radius:6px;padding:3px 8px;cursor:pointer;font-size:12px;">✕</button>
        </div>
        <div style="padding:14px 16px;">
          <div style="font-size:11px;font-weight:700;color:#D98C2B;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px;">Simplified</div>
          <div style="font-size:14px;line-height:1.7;color:#2B2A28;margin-bottom:14px;">${safe}</div>
          <div style="display:flex;gap:8px;">
            <button id="dw-replace" style="flex:1;background:linear-gradient(135deg,#D98C2B,#B06F1D);color:white;border:none;border-radius:8px;padding:9px;font-size:13px;font-weight:600;cursor:pointer;">Replace selection</button>
            <button id="dw-copy" style="background:#D98C2B;color:white;border:none;border-radius:8px;padding:9px 14px;font-size:13px;font-weight:600;cursor:pointer;">Copy</button>
          </div>
        </div>
      `, msg.simplified, msg.original);
    }

    if (msg.type === 'DW_SIMPLIFY_ERROR') {
      showPanel(`
        <div style="background:linear-gradient(135deg,#D98C2B,#B06F1D);padding:12px 16px;display:flex;align-items:center;justify-content:space-between;">
          <span style="color:white;font-weight:700;font-size:13px;">✨ DyslexiaWrite</span>
          <button id="dw-close" style="background:rgba(255,255,255,0.2);border:none;color:white;border-radius:6px;padding:3px 8px;cursor:pointer;font-size:12px;">✕</button>
        </div>
        <div style="padding:14px 16px;color:#dc2626;font-size:13px;">${esc(msg.message)}</div>
      `);
    }

    // New: whole-page simplify (triggered from popup or background context menu)
    if (msg.type === 'DW_SIMPLIFY_PAGE') {
      simplifyPage(msg.token, msg.level || 2).catch(e => {
        hideOverlay();
        showOverlay('Error: ' + (e?.message || 'Something went wrong'));
        setTimeout(hideOverlay, 4000);
      });
    }

    // New: read the whole page aloud (triggered from popup or background context menu)
    if (msg.type === 'DW_READ_PAGE') {
      readPageAloud(msg.rate);
    }

  });

  // ── Compose Overlay — Gmail, Outlook, Slack, Teams ────────────────────────

  const COMPOSE_PANEL_ID = 'dw-compose-panel';
  const CHECK_API = 'https://www.dyslexiawrite.com/api/check-message';
  const TONE_API  = 'https://www.dyslexiawrite.com/api/tone-check';

  // ── Platform detection ──────────────────────────────────────────────────────

  function detectPlatform() {
    const h = location.hostname;
    if (h.includes('mail.google.com'))                                   return 'gmail';
    if (h.includes('outlook.live.com') || h.includes('outlook.office')) return 'outlook';
    if (h.includes('slack.com'))                                         return 'slack';
    if (h.includes('teams.microsoft.com'))                               return 'teams';
    return null;
  }

  const COMPOSE_SELECTORS = {
    // Gmail: role+aria-multiline avoids matching subject/to fields; class fallbacks for older Gmail
    gmail:   'div[role="textbox"][aria-multiline="true"][contenteditable="true"], div.Am.Al.editable[contenteditable="true"], div[g_editable="true"][contenteditable="true"]',
    outlook: 'div[role="textbox"][aria-multiline="true"][contenteditable="true"], div[aria-label*="Message body"][contenteditable="true"], div[aria-label*="Nachrichtentext"][contenteditable="true"]',
    slack:   'div.ql-editor[contenteditable="true"]',
    teams:   'div[data-tid="ckeditor"][contenteditable="true"]',
  };

  // ── Local pre-filter ────────────────────────────────────────────────────────

  const HOMOPHONES = {
    'their': { check: ctx => /their (is|are|was|were|has|have)\b/.test(ctx), fix: 'there'  },
    'there': { check: ctx => /there (car|house|book|phone|dog|friend|family)\b/.test(ctx), fix: 'their' },
    'your':  { check: ctx => /\byour (going|welcome|right|wrong|sure)\b/.test(ctx),         fix: "you're" },
    'its':   { check: ctx => /\bits (been|not|a |the |going|very|really)\b/.test(ctx),      fix: "it's"  },
    'to':    { check: ctx => /\bto (much|many|late|early|soon)\b/.test(ctx),                fix: 'too'   },
    'then':  { check: ctx => /\b(more|less|bigger|better|worse) then\b/.test(ctx),          fix: 'than'  },
    'were':  { check: ctx => /\bwere (going|is|you)\b/.test(ctx),                           fix: "we're" },
    'of':    { check: ctx => /\b(could|would|should|might) of\b/.test(ctx),                 fix: 'have'  },
  };

  const MISSPELLINGS = [
    ['becuse','because'], ['becaus','because'], ['wich','which'], ['thort','thought'],
    ['wensday','Wednesday'], ['wendnesday','Wednesday'], ['feburary','February'],
    ['definately','definitely'], ['definate','definite'], ['seperate','separate'],
    ['occured','occurred'], ['recieve','receive'], ['neccessary','necessary'],
    ['accomodate','accommodate'], ['tomorow','tomorrow'], ['tommorow','tomorrow'],
    ['beleive','believe'], ['wierd','weird'], ['untill','until'], ['alot','a lot'],
    ['goverment','government'], ['enviroment','environment'], ['collegue','colleague'],
    ['calender','calendar'], ['truely','truly'], ['arguement','argument'],
    ['basicaly','basically'], ['probaly','probably'], ['supose','suppose'],
    ['writting','writing'], ['begining','beginning'], ['comming','coming'],
  ];

  function localPreFilter(text) {
    const results = [];
    const lower = text.toLowerCase();
    const words = lower.split(/\s+/);

    words.forEach((word, idx) => {
      const entry = HOMOPHONES[word];
      if (!entry) return;
      const ctx = words.slice(Math.max(0, idx - 4), idx + 5).join(' ');
      if (entry.check(ctx)) {
        results.push({ original: text.split(/\s+/)[idx], suggestion: entry.fix, reason: 'Common mix-up', source: 'local' });
      }
    });

    for (const [wrong, right] of MISSPELLINGS) {
      const re = new RegExp(`\\b${wrong}\\b`, 'gi');
      let m;
      while ((m = re.exec(text)) !== null) {
        results.push({ original: m[0], suggestion: right, reason: 'Spelling', source: 'local' });
      }
    }

    return results;
  }

  // ── Extension context guard ─────────────────────────────────────────────────

  function extOk() {
    try { return !!chrome.runtime?.id; } catch { return false; }
  }

  // ── Pattern learning ────────────────────────────────────────────────────────

  function getPatterns() {
    if (!extOk()) return Promise.resolve([]);
    return new Promise(resolve =>
      chrome.storage.local.get('dw_user_patterns', d => resolve(d.dw_user_patterns || []))
    );
  }

  function logCorrection(original, correction) {
    if (!extOk()) return;
    getPatterns().then(patterns => {
      if (!extOk()) return;
      const existing = patterns.find(p => p.original === original.toLowerCase());
      if (existing) {
        existing.frequency = (existing.frequency || 1) + 1;
        existing.lastSeen = Date.now();
      } else {
        patterns.push({ original: original.toLowerCase(), correction: correction.toLowerCase(), frequency: 1, lastSeen: Date.now() });
      }
      // Keep only the 50 most-frequent patterns
      patterns.sort((a, b) => (b.frequency || 0) - (a.frequency || 0));
      try { chrome.storage.local.set({ dw_user_patterns: patterns.slice(0, 50) }); } catch {}
    });
  }

  // ── Apply a fix to a contenteditable area ──────────────────────────────────

  function applyFix(original, fix, area) {
    const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
    const re = new RegExp(escapeRegex(original), 'i');
    let node;
    while ((node = walker.nextNode())) {
      if (re.test(node.textContent)) {
        node.textContent = node.textContent.replace(re, fix);
        area.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      }
    }
    return false;
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // ── Compose suggestion panel ────────────────────────────────────────────────

  function removeComposePanel() {
    document.getElementById(COMPOSE_PANEL_ID)?.remove();
  }

  function showComposePanel(suggestions, area, token) {
    removeComposePanel();
    if (suggestions.length === 0) return;

    const panel = document.createElement('div');
    panel.id = COMPOSE_PANEL_ID;
    Object.assign(panel.style, {
      position: 'fixed', top: '16px', left: '50%', transform: 'translateX(-50%)',
      zIndex: '2147483647', background: 'white', borderRadius: '12px',
      boxShadow: '0 4px 24px rgba(0,0,0,0.16)', fontFamily: 'Arial, sans-serif',
      fontSize: '13px', width: '360px', border: '1px solid #E6DECB',
      animation: 'dw-fadein 0.2s ease', overflow: 'hidden',
    });

    const sugItems = suggestions.map((s, i) => `
      <div style="display:flex;align-items:center;gap:8px;padding:7px 14px;border-bottom:1px solid #F4EEDE;">
        <span style="flex:1;color:#2B2A28;">
          <span style="background:#fde68a;padding:1px 4px;border-radius:3px;">${esc(s.original)}</span>
          <span style="color:#9C9686;margin:0 4px;">→</span>
          <span style="background:#d1fae5;padding:1px 4px;border-radius:3px;font-weight:600;">${esc(s.suggestion)}</span>
          <span style="color:#9C9686;font-size:11px;margin-left:4px;">${esc(s.reason || '')}</span>
        </span>
        <button type="button" data-idx="${i}"
          style="background:#D98C2B;color:white;border:none;border-radius:5px;padding:3px 10px;font-size:11px;font-weight:600;cursor:pointer;flex-shrink:0;">
          Fix
        </button>
      </div>
    `).join('');

    panel.innerHTML = `
      <div style="background:linear-gradient(135deg,#D98C2B,#B06F1D);padding:10px 14px;display:flex;align-items:center;justify-content:space-between;">
        <span style="color:white;font-weight:700;font-size:13px;">✍️ ${suggestions.length} suggestion${suggestions.length > 1 ? 's' : ''}</span>
        <div style="display:flex;gap:6px;">
          <button id="dw-comp-tone" type="button"
            style="background:rgba(255,255,255,0.2);border:none;color:white;border-radius:6px;padding:3px 10px;cursor:pointer;font-size:12px;">
            Check tone
          </button>
          <button id="dw-comp-close" type="button"
            style="background:rgba(255,255,255,0.15);border:none;color:white;border-radius:6px;padding:3px 8px;cursor:pointer;font-size:12px;">
            ✕
          </button>
        </div>
      </div>
      <div id="dw-comp-suggestions">${sugItems}</div>
      <div style="padding:8px 14px;background:#F4EEDE;display:flex;gap:6px;justify-content:flex-end;">
        <button id="dw-comp-fix-all" type="button"
          style="background:linear-gradient(135deg,#D98C2B,#B06F1D);color:white;border:none;border-radius:6px;padding:5px 14px;font-size:12px;font-weight:700;cursor:pointer;">
          Fix all
        </button>
        <button id="dw-comp-dismiss" type="button"
          style="background:#E6DECB;color:#6B6558;border:none;border-radius:6px;padding:5px 10px;font-size:12px;cursor:pointer;">
          Dismiss
        </button>
      </div>
      <div id="dw-tone-result" style="display:none;"></div>
    `;

    document.body.appendChild(panel);

    // Individual fix buttons
    panel.querySelectorAll('[data-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = suggestions[Number(btn.dataset.idx)];
        if (applyFix(s.original, s.suggestion, area)) {
          logCorrection(s.original, s.suggestion);
          btn.closest('div').remove();
          // Update header count
          const remaining = panel.querySelectorAll('[data-idx]').length;
          if (remaining === 0) removeComposePanel();
          else panel.querySelector('span[style*="font-weight:700"]').textContent =
            `✍️ ${remaining} suggestion${remaining > 1 ? 's' : ''}`;
        }
      });
    });

    // Fix all
    panel.querySelector('#dw-comp-fix-all').addEventListener('click', () => {
      suggestions.forEach(s => {
        if (applyFix(s.original, s.suggestion, area)) logCorrection(s.original, s.suggestion);
      });
      removeComposePanel();
    });

    // Dismiss
    panel.querySelector('#dw-comp-dismiss').addEventListener('click', removeComposePanel);
    panel.querySelector('#dw-comp-close').addEventListener('click', removeComposePanel);

    // Tone check
    panel.querySelector('#dw-comp-tone').addEventListener('click', async () => {
      const toneBtn = panel.querySelector('#dw-comp-tone');
      toneBtn.textContent = '…';
      toneBtn.disabled = true;
      try {
        const text = area.innerText.trim();
        const res = await fetch(TONE_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ text }),
        });
        const data = await res.json();
        showToneResult(data, area, panel);
      } catch {
        toneBtn.textContent = 'Check tone';
        toneBtn.disabled = false;
      }
    });
  }

  function showToneResult(result, area, panel) {
    const { confidence, summary, suggestion, rewrite } = result || {};
    const colors = {
      'sounds great':        { bg: '#d1fae5', text: '#065f46', icon: '✓' },
      'mostly good':         { bg: '#FBEEDA', text: '#B06F1D', icon: '~' },
      'might need adjusting':{ bg: '#fee2e2', text: '#991b1b', icon: '!' },
    };
    const c = colors[confidence] || colors['mostly good'];

    const toneDiv = panel.querySelector('#dw-tone-result');
    toneDiv.style.cssText = `display:block;padding:10px 14px;background:${c.bg};color:${c.text};font-size:13px;line-height:1.5;border-top:1px solid rgba(0,0,0,0.06);`;
    toneDiv.innerHTML = `
      <div style="font-weight:600;margin-bottom:4px;">${c.icon} ${esc(summary || '')}</div>
      ${suggestion ? `<div style="opacity:0.8;font-size:12px;margin-bottom:8px;">${esc(suggestion)}</div>` : ''}
      ${rewrite ? `
        <div style="display:flex;gap:6px;">
          <button id="dw-use-rewrite" type="button"
            style="background:${c.text};color:white;border:none;border-radius:6px;padding:4px 12px;font-size:12px;font-weight:600;cursor:pointer;">
            Use friendlier version
          </button>
          <button id="dw-keep-mine" type="button"
            style="background:transparent;border:none;color:${c.text};font-size:12px;cursor:pointer;">
            Keep mine
          </button>
        </div>` : ''}
    `;

    if (rewrite) {
      toneDiv.querySelector('#dw-use-rewrite').addEventListener('click', () => {
        area.focus();
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(area);
        sel.removeAllRanges();
        sel.addRange(range);
        document.execCommand('insertText', false, rewrite);
        removeComposePanel();
      });
      toneDiv.querySelector('#dw-keep-mine').addEventListener('click', () => {
        toneDiv.style.display = 'none';
      });
    }
  }

  // ── Compose area attachment ─────────────────────────────────────────────────

  // Small badge shown on focus to confirm extension is active
  function showDwBadge() {
    if (document.getElementById('dw-compose-badge')) return;
    const badge = document.createElement('div');
    badge.id = 'dw-compose-badge';
    badge.textContent = '✍️ DW';
    Object.assign(badge.style, {
      position: 'fixed', bottom: '8px', right: '8px', zIndex: '2147483647',
      background: '#D98C2B', color: 'white', fontSize: '11px', fontWeight: '700',
      padding: '3px 8px', borderRadius: '8px', pointerEvents: 'none',
      fontFamily: 'Arial, sans-serif', opacity: '0.85',
    });
    document.body.appendChild(badge);
    setTimeout(() => badge.remove(), 2000);
  }

  function attachToCompose(area, token) {
    if (area.dataset.dwCompose) return;
    area.dataset.dwCompose = 'true';

    area.addEventListener('focus', showDwBadge);

    let debounceTimer = null;
    let lastChecked = '';

    function onActivity() {
      if (!extOk()) return;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        if (!extOk()) return;
        const text = area.innerText.trim();
        if (text === lastChecked || text.length < 20) return;
        lastChecked = text;

        // 1. Local pre-filter (instant)
        const patterns = await getPatterns();
        let suggestions = localPreFilter(text);

        // Build a set of already-found originals to avoid dupes
        const found = new Set(suggestions.map(s => s.original.toLowerCase()));

        // 2. AI check for anything local didn't catch
        try {
          const res = await fetch(CHECK_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
            body: JSON.stringify({ text, userPatterns: patterns.slice(0, 10) }),
          });
          if (res.ok) {
            const data = await res.json();
            for (const s of (data.suggestions || [])) {
              if (!found.has(s.original.toLowerCase())) {
                suggestions.push(s);
                found.add(s.original.toLowerCase());
              }
            }
          }
        } catch { /* network error — local results are enough */ }

        if (suggestions.length > 0) showComposePanel(suggestions, area, token);
        else removeComposePanel();
      }, 1500);
    }

    area.addEventListener('input', onActivity);
    area.addEventListener('keyup', onActivity);

    // Remove panel when compose area is removed
    new MutationObserver((_, obs) => {
      if (!document.body.contains(area)) {
        removeComposePanel();
        obs.disconnect();
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  // ── Watch for compose windows appearing ────────────────────────────────────

  function watchForCompose(platform, token) {
    const selector = COMPOSE_SELECTORS[platform];
    if (!selector) return;

    // Check existing elements
    document.querySelectorAll(selector).forEach(el => attachToCompose(el, token));

    // Watch for new ones
    new MutationObserver(() => {
      document.querySelectorAll(selector).forEach(el => attachToCompose(el, token));
    }).observe(document.body, { childList: true, subtree: true });
  }

  // ── Start compose monitoring if on a supported platform ────────────────────
  const platform = detectPlatform();
  if (platform) {
    chrome.storage.local.get('dw_token', ({ dw_token }) => {
      watchForCompose(platform, dw_token || null);
    });
  }

})();
