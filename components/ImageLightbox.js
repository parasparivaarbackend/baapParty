'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';

const MIN = 1;
const MAX = 4;
const STEP = 0.5;

// Full-screen image viewer with zoom in / zoom out / reset / close.
// Optional gallery navigation: pass `gallery` (array of srcs) + `initialIndex`.
// Rendered through a portal so parent transforms (framer-motion, overflow-hidden)
// can never clip it.
export default function ImageLightbox({
  open,
  src,
  alt = '',
  caption,
  gallery = null,        // 👈 optional array of srcs
  initialIndex = 0,      // 👈 current index in gallery
  onClose,
}) {
  const { t } = useLang();
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(initialIndex);
  const drag = useRef(null);

  useEffect(() => setMounted(true), []);

  // normalize gallery -> array of plain srcs
  const images = Array.isArray(gallery) && gallery.length
    ? gallery.map((g) => (typeof g === 'string' ? g : g?.src)).filter(Boolean)
    : src
      ? [src]
      : [];

  const hasMany = images.length > 1;
  const currentSrc = images[index] ?? src;

  const next = useCallback(() => {
    if (!hasMany) return;
    setIndex((i) => (i + 1) % images.length);
  }, [hasMany, images.length]);

  const prev = useCallback(() => {
    if (!hasMany) return;
    setIndex((i) => (i - 1 + images.length) % images.length);
  }, [hasMany, images.length]);

  // reset zoom + position whenever the image / index changes or viewer opens
  useEffect(() => {
    if (open) {
      setScale(1);
      setPos({ x: 0, y: 0 });
    }
  }, [open, currentSrc]);

  // sync index when opened with a new initialIndex
  useEffect(() => {
    if (open) setIndex(initialIndex);
  }, [open, initialIndex]);

  const zoomTo = useCallback((nextScale) => {
    const s = Math.min(MAX, Math.max(MIN, nextScale));
    setScale(s);
    if (s === 1) setPos({ x: 0, y: 0 });
  }, []);

  // Esc / + / - / ← / → keys, and lock page scroll while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === '+' || e.key === '=') zoomTo(scale + STEP);
      else if (e.key === '-') zoomTo(scale - STEP);
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, scale, zoomTo, next, prev]);

  if (!open || !currentSrc || !mounted) return null;

  const onWheel = (e) => zoomTo(scale + (e.deltaY < 0 ? STEP : -STEP));

  const onPointerDown = (e) => {
    if (scale === 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
  };
  const onPointerUp = () => (drag.current = null);

  const btn =
    'flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 disabled:opacity-30 disabled:hover:bg-white/10';

  const navBtn =
    'absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25';

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex flex-col bg-black/90 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t("Image viewer")}
    >
      {/* toolbar */}
      <div
        className="flex items-center justify-between gap-3 px-4 py-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button type="button" className={btn} onClick={() => zoomTo(scale - STEP)} disabled={scale <= MIN} aria-label={t("Zoom out")}>
            <Minus size={18} />
          </button>
          <span className="w-12 text-center text-xs font-bold text-white/80">{Math.round(scale * 100)}%</span>
          <button type="button" className={btn} onClick={() => zoomTo(scale + STEP)} disabled={scale >= MAX} aria-label={t("Zoom in")}>
            <Plus size={18} />
          </button>
          <button type="button" className={btn} onClick={() => zoomTo(1)} disabled={scale === 1} aria-label={t("Reset zoom")}>
            <RotateCcw size={16} />
          </button>
        </div>
        <button type="button" className={btn} onClick={onClose} aria-label={t("Close image")}>
          <X size={22} />
        </button>
      </div>

      {/* image area */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 pb-4"
        onWheel={onWheel}
      >
        {/* prev */}
        {hasMany && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className={`${navBtn} left-2 md:left-6`}
            aria-label={t("Previous image")}
          >
            <ChevronLeft size={28} />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentSrc}
          alt={alt || `Image ${index + 1}`}
          draggable={false}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={() => zoomTo(scale === 1 ? 2 : 1)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
            cursor: scale > 1 ? 'grab' : 'zoom-in',
            touchAction: 'none',
          }}
          className="max-h-full max-w-full select-none rounded-lg object-contain shadow-2xl transition-transform duration-150"
        />

        {/* next */}
        {hasMany && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className={`${navBtn} right-2 md:right-6`}
            aria-label={t("Next image")}
          >
            <ChevronRight size={28} />
          </button>
        )}
      </div>

      {/* counter + caption */}
      {(hasMany || caption) && (
        <div className="flex flex-col items-center gap-1 px-4 pb-4" onClick={(e) => e.stopPropagation()}>
          {caption && (
            <p className="text-center text-sm font-semibold text-white/80">{caption}</p>
          )}
          {hasMany && (
            <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/80">
              {index + 1} / {images.length}
            </p>
          )}
        </div>
      )}
    </div>,
    document.body
  );
}