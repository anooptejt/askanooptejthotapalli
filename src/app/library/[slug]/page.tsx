import type { Metadata } from "next"
import { MediumArticleView } from "@/components/medium-article"
import { articlesFor, findArticle } from "@/lib/medium-articles"
import { siteUrl } from "@/lib/site"

export function generateStaticParams() { return articlesFor("library").map(article => ({ slug: article.slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const article = findArticle("library", (await params).slug)
  if (!article) return {}
  const url = `${siteUrl}library/${article.slug}/`
  const images = article.hero ? [{ url: `${siteUrl}${article.hero.slice(1)}`, width: article.heroWidth, height: article.heroHeight, alt: article.heroAlt ?? article.title }] : undefined
  return {
    title: article.title,
    description: article.dek,
    alternates: { canonical: url },
    openGraph: { type: "article", title: article.title, description: article.dek, url, images, publishedTime: article.date, authors: ["Anoop Tej Thotapalli"] },
    twitter: { card: "summary_large_image", title: article.title, description: article.dek, images: images?.map(image => image.url) },
  }
}
export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <MediumArticleView kind="library" params={params} />
}
