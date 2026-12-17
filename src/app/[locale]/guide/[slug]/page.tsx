import type { Metadata } from "next";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/site/container";
import { LinkButton } from "@/components/ui/button";
import { GuideCard } from "@/components/guide/guide-card";
import { GuideMarkdown } from "@/components/guide/markdown";
import { RecommendButton, ViewCount } from "@/components/guide/post-actions";
import { JsonLd } from "@/components/seo/json-ld";
import { excerpt, formatGuideDate } from "@/lib/guide";
import { withBoost } from "@/lib/guide-boost";
import { GUIDE_VISITOR_COOKIE } from "@/lib/guide-visitor";
import { prisma } from "@/lib/prisma";
import { absUrl, breadcrumbLd, SITE_NAME_KO } from "@/lib/seo";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string }>;

/** 주소의 한글은 인코딩된 채로 올 수 있어 풀어서 찾습니다. */
function decodeSlug(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** 공개 글은 누구나, 비공개 글은 관리자만(미리보기) 볼 수 있습니다. */
const getPost = cache(async (slug: string) => {
  const post = await prisma.guidePost.findUnique({ where: { slug } });
  if (!post || post.isPublished) return post;
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  return (await verifyAdminSessionToken(token)) ? post : null;
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = await getPost(decodeSlug((await params).slug));
  if (!post) return { title: "글을 찾을 수 없습니다", robots: { index: false } };

  const description = post.summary || excerpt(post.body, 150);
  const image = post.coverUrl ?? "/og/main.jpg";
  return {
    title: post.title,
    description,
    alternates: { canonical: `/guide/${post.slug}` },
    ...(post.isPublished ? {} : { robots: { index: false } }),
    openGraph: {
      type: "article",
      siteName: SITE_NAME_KO,
      title: post.title,
      description,
      locale: "ko_KR",
      images: [{ url: image, alt: post.title }],
      ...(post.publishedAt ? { publishedTime: post.publishedAt.toISOString() } : {}),
      modifiedTime: post.updatedAt.toISOString(),
    },
    twitter: { card: "summary_large_image", title: post.title, description, images: [image] },
  };
}

export default async function GuidePostPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "guide" });
  const post = await getPost(decodeSlug(slug));
  if (!post) notFound();

  const visitorId = (await cookies()).get(GUIDE_VISITOR_COOKIE)?.value;
  const latest = {
    orderBy: [{ publishedAt: "desc" as const }, { createdAt: "desc" as const }],
    take: 3,
  };
  const [liked, sameCategory, recent] = await Promise.all([
    visitorId
      ? prisma.guideLike.findUnique({ where: { postId_visitorId: { postId: post.id, visitorId } } })
      : null,
    prisma.guidePost.findMany({ where: { isPublished: true, id: { not: post.id }, category: post.category }, ...latest }),
    prisma.guidePost.findMany({ where: { isPublished: true, id: { not: post.id }, category: { not: post.category } }, ...latest }),
  ]);
  // 같은 카테고리 글을 먼저 보여 주고, 모자라면 최신 글로 채웁니다.
  const others = [...sameCategory, ...recent].slice(0, 3);

  const shown = withBoost(post);
  const path = `/guide/${post.slug}`;
  const published = post.publishedAt ?? post.createdAt;

  return (
    <Container className="py-12 sm:py-20">
      {post.isPublished && (
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: post.title,
              description: post.summary || excerpt(post.body, 150),
              image: post.coverUrl ?? absUrl("/og/main.jpg"),
              datePublished: published.toISOString(),
              dateModified: post.updatedAt.toISOString(),
              mainEntityOfPage: absUrl(path),
              author: { "@type": "Organization", name: SITE_NAME_KO, url: absUrl("/") },
              publisher: {
                "@type": "Organization",
                name: SITE_NAME_KO,
                logo: { "@type": "ImageObject", url: absUrl("/brand/logo.png") },
              },
            },
            breadcrumbLd([
              { name: "홈", path: "/" },
              { name: "호짬 가이드", path: "/guide" },
              { name: post.title, path },
            ]),
          ]}
        />
      )}

      <article className="mx-auto max-w-3xl">
        <Link href="/guide" className="text-sm text-fg-muted transition-colors hover:text-fg">
          ← {t("backToList")}
        </Link>

        {!post.isPublished && (
          <p className="mt-6 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">
            {t("draftNotice")}
          </p>
        )}

        <header className="mt-6 border-b border-border pb-6">
          <h1 className="break-keep text-3xl font-semibold leading-tight text-fg sm:text-4xl">{post.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-fg-subtle">
            <time dateTime={published.toISOString()}>{formatGuideDate(published, locale)}</time>
            <ViewCount postId={post.id} initial={shown.viewCount} track={post.isPublished} />
          </div>
        </header>

        {post.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverUrl} alt={post.title} className="mt-8 h-auto w-full rounded-2xl" />
        )}

        <div className="mt-8">
          <GuideMarkdown body={post.body} />
        </div>

        <div className="mt-12 flex justify-center border-t border-border pt-10">
          <RecommendButton
            postId={post.id}
            initialCount={shown.likeCount}
            initialLiked={Boolean(liked)}
            disabled={!post.isPublished}
          />
        </div>

        <aside className="mt-10 rounded-2xl border border-border bg-bg-elevated px-6 py-8 text-center">
          <p className="break-keep text-lg font-semibold text-fg">{t("ctaTitle")}</p>
          <p className="mt-2 break-keep text-sm text-fg-muted">{t("ctaBody")}</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <LinkButton href="/inquiry?source=guide">{t("ctaInquiry")}</LinkButton>
            <LinkButton href="/hotels" variant="secondary">
              {t("ctaHotels")}
            </LinkButton>
          </div>
        </aside>
      </article>

      {others.length > 0 && (
        <section className="mt-20 border-t border-border pt-12">
          <h2 className="text-2xl font-semibold text-fg">{t("related")}</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => (
              <GuideCard key={other.id} post={other} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
