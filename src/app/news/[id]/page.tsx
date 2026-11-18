import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NewsArticlePage } from '../../../components/news/NewsArticlePage';
import { fetchNewsArticle } from '../../../api/news.server';

type Props = { params: Promise<{ id: string }> };

const DESCRIPTION_MAX = 160;

function toDescription(summary: string): string {
  const text = summary.replace(/\s+/g, ' ').trim();
  return text.length > DESCRIPTION_MAX ? `${text.slice(0, DESCRIPTION_MAX - 1).trimEnd()}…` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const res = await fetchNewsArticle(id);
  if (res.status !== 'ok') return { title: 'Новости' };

  const { article } = res;
  const description = toDescription(article.summary ?? '');
  const images = article.cover_url ? [article.cover_url] : undefined;
  return {
    title: article.title,
    description,
    openGraph: {
      type: 'article',
      title: article.title,
      description,
      images,
      publishedTime: article.published_at ?? undefined,
    },
    twitter: { card: images ? 'summary_large_image' : 'summary', title: article.title, description, images },
  };
}

export default async function NewsArticleRoute({ params }: Props) {
  const { id } = await params;
  const res = await fetchNewsArticle(id);
  if (res.status === 'not_found') notFound();
  return <NewsArticlePage id={id} initialArticle={res.status === 'ok' ? res.article : null} />;
}
