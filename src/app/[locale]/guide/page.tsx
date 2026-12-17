import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/site/container";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { GuideCard } from "@/components/guide/guide-card";
import { JsonLd } from "@/components/seo/json-ld";
import { GUIDE_PAGE_SIZE } from "@/lib/guide";
import { prisma } from "@/lib/prisma";
import { breadcrumbLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ page?: string }>;

const pageNumber = (value?: string) => Math.max(1, Math.floor(Number(value)) || 1);

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const page = pageNumber((await searchParams).page);
  return {
    title: page === 1 ? "호짬 가이드 · 여행·호텔·골프 정보" : `호짬 가이드 ${page}페이지`,
    description:
      "호치민에서 호짬 가는 법, 호텔과 객실 고르기, 골프 라운드 준비까지. 호짬 여행에 필요한 정보를 모은 호짬 가이드입니다.",
    alternates: { canonical: page === 1 ? "/guide" : `/guide?page=${page}` },
  };
}

export default async function GuideListPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const { locale } = await params;
  const page = pageNumber((await searchParams).page);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "guide" });

  const [total, posts] = await Promise.all([
    prisma.guidePost.count({ where: { isPublished: true } }),
    prisma.guidePost.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * GUIDE_PAGE_SIZE,
      take: GUIDE_PAGE_SIZE,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / GUIDE_PAGE_SIZE));
  const pageHref = (n: number) => (n === 1 ? "/guide" : `/guide?page=${n}`);

  return (
    <Container className="py-16 sm:py-24">
      <JsonLd
        data={breadcrumbLd([
          { name: "홈", path: "/" },
          { name: "호짬 가이드", path: "/guide" },
        ])}
      />
      <Reveal>
        <h1 className="text-3xl font-semibold text-fg sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 max-w-xl break-keep text-sm leading-relaxed text-fg-muted sm:text-base">
          {t("subtitle")}
        </p>
      </Reveal>

      {posts.length === 0 ? (
        <p className="mt-12 rounded-2xl border border-border bg-bg-elevated p-8 text-sm text-fg-muted">{t("empty")}</p>
      ) : (
        <RevealGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <RevealItem key={post.id}>
              <GuideCard post={post} locale={locale} />
            </RevealItem>
          ))}
        </RevealGroup>
      )}

      {pages > 1 && (
        <nav aria-label={t("pagination")} className="mt-12 flex items-center justify-center gap-2 text-sm">
          {page > 1 && (
            <Link
              href={pageHref(page - 1)}
              aria-label={t("prevPage")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg-muted hover:text-fg"
            >
              <ChevronLeft size={16} />
            </Link>
          )}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={pageHref(n)}
              aria-current={n === page ? "page" : undefined}
              className={`flex h-10 min-w-10 items-center justify-center rounded-full border px-3 ${
                n === page ? "border-accent text-accent" : "border-border text-fg-muted hover:text-fg"
              }`}
            >
              {n}
            </Link>
          ))}
          {page < pages && (
            <Link
              href={pageHref(page + 1)}
              aria-label={t("nextPage")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg-muted hover:text-fg"
            >
              <ChevronRight size={16} />
            </Link>
          )}
        </nav>
      )}
    </Container>
  );
}
