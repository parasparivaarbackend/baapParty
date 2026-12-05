import ZoomableImage from '@/components/ZoomableImage';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from "lucide-react";
import PageHeader from '@/components/PageHeader';
import CtaBanner from '@/components/CtaBanner';
import { getBlogPost } from '@/lib/db/blog';
import { sanitizeRichText, looksLikeHtml, stripHtml } from "@/lib/sanitizeHtml";
import { getT } from '@/lib/i18n-server';
import { getYouTubeEmbedUrl, isYouTubeUrl } from '@/lib/youtube';

const formatDate = (d, locale) =>
  new Date(d).toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' });

export async function generateMetadata({ params }) {
  const { id } = await params;
  const post = await getBlogPost(id);
  if (!post) return { title: "Blog" };
  const description = post.excerpt || stripHtml(post.content).slice(0, 160);
  const keywords = (post.keywords || "").split(",").map((k) => k.trim()).filter(Boolean);
  return {
    title: post.title,
    description,
    ...(keywords.length ? { keywords } : {}),
    openGraph: {title: post.title,description,type: "article",...(post.image ? { images: [post.image] } : {}),},
  };
}

export default async function BlogDetailPage({ params }) {
  const { id } = await params;
  const { t, locale } = await getT();
  const post = await getBlogPost(id);
  if (!post) return notFound();
  const isVideo = post.mediaType === 'video' && post.videoUrl;

  return (
    <>
      <PageHeader eyebrow={post.category} title={post.title} crumb={t("Blog")}/>

      <section className="bg-paper py-16">
        <div className="mx-auto max-w-3xl px-6 lg:px-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink-soft transition-colors hover:text-saffron"
          >
            <ArrowLeft size={16} /> {t("Back to all posts")}
          </Link>

          <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-ink-soft/70">
            {formatDate(post.date, locale)} · {post.author}
          </p>

          <div className="mt-6 overflow-hidden rounded-2xl bg-ink shadow-card">
            {isVideo ? (
              <div className="relative aspect-[16/9] w-full">
                {isYouTubeUrl(post.videoUrl) ? (
                  <iframe
                    src={getYouTubeEmbedUrl(post.videoUrl, false)}
                    title={post.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                ) : (
                  <video src={post.videoUrl} controls className="h-full w-full">
                    {t("Your browser does not support the video tag.")}
                  </video>
                )}
              </div>
            ) : (
              <div className="relative aspect-[16/9] w-full">
                <ZoomableImage src={post.image} alt={post.title} fill className="object-cover" />
              </div>
            )}
          </div>
          
          {post.link && (
            <a
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-saffron-dark"
            >
              <ExternalLink size={15} /> {t("Official website")}
            </a>
          )}

          {looksLikeHtml(post.content) ? (
            <article
              className="rich-content mt-8"
              dangerouslySetInnerHTML={{__html: sanitizeRichText(post.content),
              }}
            />
          ) : (
            // older posts were saved as plain text
            <article className="rich-content rich-content--plain mt-8">{post.content || post.excerpt}</article>
          )}
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
