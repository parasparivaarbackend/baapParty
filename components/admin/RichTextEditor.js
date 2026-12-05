'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Link2,
  Unlink,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Highlighter,
  Palette,
  Eraser,
  Undo2,
  Redo2,
  Heading2,
  Heading3,
  Pilcrow,
} from 'lucide-react';

const TEXT_COLORS = ['#14213D', '#C7481D', '#E85D2C', '#0B6E4F', '#1D3E82', '#B91C1C', '#7C3AED', '#6B7280'];
const HIGHLIGHTS = ['#FFF3B0', '#FFD9C7', '#CDEFD9', '#D5E3FF', '#F5D0FE', '#E5E7EB'];

/* ------------------------------------------------------------------ */
/* Paste cleaning: Google Docs / Word paste is reduced to the few tags   */
/* the site supports (headings, bold, italic, lists, links, colours).    */
/* ------------------------------------------------------------------ */
const BLOCK = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'TABLE', 'TR']);

function lum(color) {
  const m = /rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(color || '');
  if (m) return 0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3];
  const h = /^#([0-9a-f]{6})$/i.exec(color || '');
  if (h) {
    const n = parseInt(h[1], 16);
    return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  }
  return null;
}
const usefulColor = (c) => {
  const l = lum(c);
  return l !== null && l > 45 && l < 235;
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function cleanNode(node) {
  if (node.nodeType === 3) return esc(node.nodeValue.replace(/ /g, ' '));
  if (node.nodeType !== 1) return '';
  const tag = node.tagName;
  if (['SCRIPT', 'STYLE', 'META', 'LINK', 'HEAD', 'TITLE'].includes(tag)) return '';
  if (tag === 'BR') return '<br>';
  let inner = Array.from(node.childNodes).map(cleanNode).join('');
  const st = node.style || {};

  if (tag === 'H1' || tag === 'H2') return `<h2>${inner}</h2>`;
  if (['H3', 'H4', 'H5', 'H6'].includes(tag)) return `<h3>${inner}</h3>`;
  if (tag === 'UL' || tag === 'OL') return `<${tag.toLowerCase()}>${inner}</${tag.toLowerCase()}>`;
  if (tag === 'LI') return `<li>${inner.replace(/^<p>|<\/p>$/g, '')}</li>`;
  if (tag === 'BLOCKQUOTE') return `<blockquote>${inner}</blockquote>`;
  if (tag === 'A') {
    const href = node.getAttribute('href');
    return href && /^(https?:|mailto:|tel:)/i.test(href) ? `<a href="${esc(href)}">${inner}</a>` : inner;
  }
  if (tag === 'P' || (tag === 'DIV' && Array.from(node.children).every((c) => !BLOCK.has(c.tagName)))) {
    return inner.trim() ? `<p>${inner}</p>` : '';
  }
  if (tag === 'DIV' || tag === 'TABLE' || tag === 'TBODY' || tag === 'TR' || tag === 'TD') return inner;

  // Inline wrappers: keep only meaningful formatting (Docs wraps everything in <b style="font-weight:normal">).
  const weight = st.fontWeight;
  const isBold = tag === 'STRONG' || (tag === 'B' ? weight !== 'normal' && weight !== '400' : weight === 'bold' || parseInt(weight, 10) >= 600);
  const isItalic = tag === 'EM' || tag === 'I' || st.fontStyle === 'italic';
  const deco = st.textDecorationLine || st.textDecoration || '';
  const isUnder = tag === 'U' || /underline/.test(deco);
  const isStrike = tag === 'S' || tag === 'STRIKE' || tag === 'DEL' || /line-through/.test(deco);
  if (!inner) return '';
  if (usefulColor(st.color)) inner = `<span style="color:${st.color}">${inner}</span>`;
  if (usefulColor(st.backgroundColor)) inner = `<span style="background-color:${st.backgroundColor}">${inner}</span>`;
  if (isStrike) inner = `<s>${inner}</s>`;
  if (isUnder && !node.closest?.('a')) inner = `<u>${inner}</u>`;
  if (isItalic) inner = `<em>${inner}</em>`;
  if (isBold) inner = `<strong>${inner}</strong>`;
  return inner;
}

function cleanPastedHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return Array.from(doc.body.childNodes).map(cleanNode).join('');
}

/* ------------------------------------------------------------------ */

function Btn({ title, onClick, active, children }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      // mouseDown + preventDefault keeps the text selection inside the editor
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`flex h-8 w-8 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-ink/8 hover:text-ink ${
        active ? 'bg-saffron/15 text-saffron-dark' : ''
      }`}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-5 w-px bg-ink/10" />;

/**
 * Small rich-text editor (headings, bold/italic/underline, colours, lists, links, alignment).
 * Value is an HTML string - it is sanitised again on the server before saving.
 * Mount it with a `key` that changes whenever a different record is opened.
 */
export default function RichTextEditor({ value, onChange, placeholder = 'Start writing...', minHeight = 260, error }) {
  const ref = useRef(null);
  const savedRange = useRef(null);
  const [popover, setPopover] = useState(null); // 'color' | 'highlight' | 'link' | null
  const [linkUrl, setLinkUrl] = useState('https://');
  const [empty, setEmpty] = useState(!value);

  useEffect(() => {
    if (ref.current) {
      ref.current.innerHTML = value || '';
      try {
        document.execCommand('defaultParagraphSeparator', false, 'p');
      } catch {}
    }
    // initial value only - parent re-mounts the editor (key) for another record
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = () => {
    const el = ref.current;
    if (!el) return;
    const html = el.innerHTML;
    const isEmpty = !el.textContent.trim() && !/<(img|hr|li)\b/i.test(html);
    setEmpty(isEmpty);
    onChange(isEmpty ? '' : html);
  };

  const focusEditor = () => ref.current?.focus();

  const exec = (cmd, arg = null, css = false) => {
    focusEditor();
    try {
      document.execCommand('styleWithCSS', false, css);
    } catch {}
    document.execCommand(cmd, false, arg);
    setPopover(null);
    emit();
  };

  const block = (tag) => exec('formatBlock', tag);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && ref.current?.contains(sel.anchorNode)) savedRange.current = sel.getRangeAt(0).cloneRange();
  };
  const restoreSelection = () => {
    focusEditor();
    const sel = window.getSelection();
    if (savedRange.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  const openLink = () => {
    saveSelection();
    setLinkUrl('https://');
    setPopover((p) => (p === 'link' ? null : 'link'));
  };
  const applyLink = () => {
    const url = linkUrl.trim();
    if (!/^(https?:\/\/|mailto:|tel:)/i.test(url) || url === 'https://') return;
    restoreSelection();
    const sel = window.getSelection();
    if (sel && sel.isCollapsed) {
      document.execCommand('insertHTML', false, `<a href="${esc(url)}">${esc(url)}</a>`);
    } else {
      document.execCommand('createLink', false, url);
    }
    setPopover(null);
    emit();
  };

  const openColor = (kind) => {
    saveSelection();
    setPopover((p) => (p === kind ? null : kind));
  };
  const applyColor = (kind, color) => {
    restoreSelection();
    exec(kind === 'color' ? 'foreColor' : 'hiliteColor', color, true);
  };

  const onPaste = (e) => {
    const html = e.clipboardData.getData('text/html');
    if (!html) return; // plain text paste is fine as-is
    e.preventDefault();
    document.execCommand('insertHTML', false, cleanPastedHtml(html));
    emit();
  };

  return (
    <div>
      <div
        className={`overflow-hidden rounded-xl border-2 bg-white transition-colors ${
          error ? 'border-saffron-dark' : 'border-ink/10 focus-within:border-saffron'
        }`}
      >
        <div className="relative flex flex-wrap items-center gap-0.5 border-b border-ink/8 bg-ivory px-2 py-1.5">
          <Btn title="Heading" onClick={() => block('h2')}><Heading2 size={16} /></Btn>
          <Btn title="Sub-heading" onClick={() => block('h3')}><Heading3 size={16} /></Btn>
          <Btn title="Normal paragraph" onClick={() => block('p')}><Pilcrow size={16} /></Btn>
          <Sep />
          <Btn title="Bold" onClick={() => exec('bold')}><Bold size={16} /></Btn>
          <Btn title="Italic" onClick={() => exec('italic')}><Italic size={16} /></Btn>
          <Btn title="Underline" onClick={() => exec('underline')}><Underline size={16} /></Btn>
          <Btn title="Strikethrough" onClick={() => exec('strikeThrough')}><Strikethrough size={16} /></Btn>
          <Sep />
          <Btn title="Text colour" active={popover === 'color'} onClick={() => openColor('color')}><Palette size={16} /></Btn>
          <Btn title="Highlight" active={popover === 'highlight'} onClick={() => openColor('highlight')}><Highlighter size={16} /></Btn>
          <Sep />
          <Btn title="Bullet list" onClick={() => exec('insertUnorderedList')}><List size={16} /></Btn>
          <Btn title="Numbered list" onClick={() => exec('insertOrderedList')}><ListOrdered size={16} /></Btn>
          <Btn title="Quote" onClick={() => block('blockquote')}><Quote size={16} /></Btn>
          <Sep />
          <Btn title="Align left" onClick={() => exec('justifyLeft', null, true)}><AlignLeft size={16} /></Btn>
          <Btn title="Align centre" onClick={() => exec('justifyCenter', null, true)}><AlignCenter size={16} /></Btn>
          <Btn title="Align right" onClick={() => exec('justifyRight', null, true)}><AlignRight size={16} /></Btn>
          <Sep />
          <Btn title="Add link" active={popover === 'link'} onClick={openLink}><Link2 size={16} /></Btn>
          <Btn title="Remove link" onClick={() => exec('unlink')}><Unlink size={16} /></Btn>
          <Btn title="Clear formatting" onClick={() => { exec('removeFormat'); block('p'); }}><Eraser size={16} /></Btn>
          <Sep />
          <Btn title="Undo" onClick={() => exec('undo')}><Undo2 size={16} /></Btn>
          <Btn title="Redo" onClick={() => exec('redo')}><Redo2 size={16} /></Btn>

          {(popover === 'color' || popover === 'highlight') && (
            <div className="absolute left-2 top-full z-10 mt-1 flex items-center gap-1.5 rounded-xl border border-ink/10 bg-white p-2 shadow-card-hover">
              {(popover === 'color' ? TEXT_COLORS : HIGHLIGHTS).map((c) => (
                <button
                  key={c}
                  type="button"
                  title={c}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applyColor(popover, c);
                  }}
                  className="h-6 w-6 rounded-full border border-ink/15"
                  style={{ background: c }}
                />
              ))}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyColor(popover, popover === 'color' ? '#14213D' : 'transparent');
                }}
                className="ml-1 rounded-md px-2 py-1 text-[11px] font-bold text-ink-soft hover:bg-ink/5"
              >
                Reset
              </button>
            </div>
          )}

          {popover === 'link' && (
            <div className="absolute left-2 top-full z-10 mt-1 flex w-[min(24rem,90%)] items-center gap-2 rounded-xl border border-ink/10 bg-white p-2 shadow-card-hover">
              <input
                autoFocus
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyLink();
                  }
                }}
                placeholder="https://example.com"
                className="min-w-0 flex-1 rounded-lg border-2 border-ink/10 bg-ivory px-3 py-1.5 text-sm outline-none focus:border-saffron"
              />
              <button
                type="button"
                onClick={applyLink}
                className="rounded-lg bg-saffron px-3 py-1.5 text-xs font-bold uppercase text-white hover:bg-saffron-dark"
              >
                Add
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          {empty && (
            <p className="pointer-events-none absolute left-4 top-3 text-sm text-ink-soft/50">{placeholder}</p>
          )}
          <div
            ref={ref}
            contentEditable
            suppressContentEditableWarning
            onInput={emit}
            onBlur={() => {
              saveSelection();
              emit();
            }}
            onPaste={onPaste}
            className="rich-content admin-scroll max-h-[55vh] overflow-y-auto px-4 py-3 text-sm outline-none"
            style={{ minHeight }}
          />
        </div>
      </div>
      {error && <p className="mt-1.5 text-xs font-semibold text-saffron-dark">{error}</p>}
    </div>
  );
}
