import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CtaBanner from '@/components/CtaBanner';
import ZoomableImage from '@/components/ZoomableImage';
import { getENews } from '@/lib/db/enews';
import { getT } from '@/lib/i18n-server';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const item = await getENews(id);
  return item ? { title: `${item.title} — eNews`, description: item.title } : { title: 'eNews' };
}

export default async function ENewsDetailPage({ params }) {
  const { id } = await params;
  const { t, locale } = await getT();
  const item = await getENews(id);
  if (!item) return notFound();

  const clippings = item.clippings?.length ? item.clippings : item.image ? [item.image] : [];

  // 👇 plain src array for the gallery lightbox
  const gallerySrcs = clippings
    .map((c) => (typeof c === 'string' ? c : c?.src))
    .filter(Boolean);

  const meta = [
    item.date
      ? new Date(item.date).toLocaleDateString(locale, {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
      : '',
    item.source,
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        eyebrow={t("In the Press")}
        title={item.title}
        crumb={t("eNews")}
      />

      <section className="bg-paper py-14">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <Link
            href="/enews"
            className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink-soft transition-colors hover:text-saffron"
          >
            <ArrowLeft size={16} /> {t("Back to all eNews")}
          </Link>

          {meta.length > 0 && (
            <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-ink-soft/70">
              {meta.join(" · ")}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {clippings.map((src, i) => (
              <div
                key={`${typeof src === 'string' ? src : src?.src}-${i}`}
                className="overflow-hidden rounded-2xl bg-white shadow-card"
              >
                {/* Tap the image or the zoom icon for the full-size view */}
                <div className="relative aspect-[3/4] w-full bg-ink/5">
                  <ZoomableImage
                    src={src}
                    alt={`${item.title} — ${i + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-contain"
                    gallery={gallerySrcs}   // 👈 saari clippings
                    index={i}               // 👈 current position
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}