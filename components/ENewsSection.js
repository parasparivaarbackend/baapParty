'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Images } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';

const formatDate = (d, locale) =>
  d ? new Date(d).toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' }) : '';

// Grid of eNews cards (cover photo + title). Clicking one opens /enews/<id> with all its cuttings.
export default function ENewsSection() {
  const { t, locale } = useLang();
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/enews')
      .then((r) => r.json())
      .then((d) => alive && setItems(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className="bg-paper py-14">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {loaded && items.length === 0 && (
          <p className="py-10 text-center text-sm text-ink-soft">{t('No eNews published yet — check back soon.')}</p>
        )}

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((n, i) => {
            const count = (n.clippings || []).length;
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              >
                <Link
                  href={`/enews/${n.id}`}
                  className="group block overflow-hidden rounded-2xl bg-white shadow-card transition-all hover:-translate-y-1.5 hover:shadow-card-hover"
                >
                  <div className="relative h-56 overflow-hidden bg-ink/5">
                    <Image
                      src={n.image || '/placeholders/landscape.svg'}
                      alt={n.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    {count > 1 && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                        <Images size={13} /> {count}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    {(n.date || n.source) && (
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft/70">
                        {[formatDate(n.date, locale), n.source].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-bold leading-snug text-ink">{n.title}</h3>
                    <span className="mt-3 inline-block text-sm font-bold text-saffron transition-colors group-hover:text-saffron-dark">
                      {t('View cuttings →')}
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
