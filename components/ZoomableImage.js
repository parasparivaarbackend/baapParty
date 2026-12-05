'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import ImageLightbox from './ImageLightbox';
import { useLang } from '@/context/LanguageContext';


export default function ZoomableImage({
  src,
  alt = '',
  caption,
  buttonClassName = '',
  zoomable = true,
  gallery,
  index = 0,
  ...imageProps
}) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const { className = '', ...rest } = imageProps;

  // Normalize gallery -> array of plain src strings
  const gallerySrcs = Array.isArray(gallery) && gallery.length
    ? gallery.map((g) => (typeof g === 'string' ? g : g?.src)).filter(Boolean)
    : null;

  const currentSrc = typeof src === 'string' ? src : src?.src;

  // e.g. video thumbnails: plain image, no zoom icon
  if (!zoomable) return <Image src={src} alt={alt} className={className} {...rest} />;

  return (
    <>
      <Image
        src={src}
        alt={alt}
        className={`${className} cursor-zoom-in`}
        onClick={() => setOpen(true)}
        {...rest}
      />
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={t("View larger image")}
        className={`zoom-btn absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm ${buttonClassName}`}
      >
        <Maximize2 size={15} />
      </button>
      <ImageLightbox
        open={open}
        src={currentSrc}
        alt={alt}
        caption={caption}
        gallery={gallerySrcs}
        initialIndex={index}
        onClose={() => setOpen(false)}
      />
    </>
  );
}