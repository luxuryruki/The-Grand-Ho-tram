import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/site/container";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { GuideCard } from "@/components/guide/guide-card";
import { JsonLd } from "@/components/seo/json-ld";
import { formatGuideDate, GUIDE_CARD_COUNT, GUIDE_PAGE_SIZE } from "@/lib/guide";
import { withBoost } from "@/lib/guide-boost";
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
  const requested = pageNumber((await searchParams).page);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "guide" });

  const where = { isPublished: true };
  const orderBy = [{ publishedAt: "desc" as const }, { createdAt: "desc" as const }];
  const total = await prisma.guidePost.count({ where });
  const pages = Math.max(1, Math.ceil(total / GUIDE_PAGE_SIZE));
  const page = Math.min(requested, pages);
  const [latest, rows] = await Promise.all([
    prisma.guidePost.findMany({ where, orderBy, take: GUIDE_CARD_COUNT }),
    prisma.guidePost.findMany({
      where,
      orderBy,
      skip: (page - 1) * GUIDE_PAGE_SIZE,
      take: GUIDE_PAGE_SIZE,
      select: { id: true, slug: true, title: true, publishedAt: true, viewCount: true, likeCount: true },
    }),
  ]);
  // 페이지를 넘기면 화면이 맨 위가 아니라 표 위치에 머물게 합니다.
  const pageHref = (n: number) => `${n === 1 ? "/guide" : `/guide?page=${n}`}#all-posts`;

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

      {total === 0 ? (
        <p className="mt-12 rounded-2xl border border-border bg-bg-elevated p-8 text-sm text-fg-muted">{t("empty")}</p>
      ) : (
        <>
          <RevealGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((post) => (
              <RevealItem key={post.id}>
                <GuideCard post={post} locale={locale} />
              </RevealItem>
            ))}
          </RevealGroup>

          <section id="all-posts" className="mt-20 scroll-mt-32 lg:scroll-mt-24">
            <h2 className="text-2xl font-semibold text-fg">{t("allPosts")}</h2>
            <div className="mt-5 overflow-hidden rounded-2xl border border-border">
              <table className="w-full table-fixed text-left text-sm">
                <thead className="border-b border-border bg-bg-elevated text-xs text-fg-subtle">
                  <tr>
                    <th scope="col" className="hidden w-16 px-4 py-3 text-center font-medium sm:table-cell">
                      {t("tableNo")}
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">{t("tableTitle")}</th>
                    <th scope="col" className="hidden w-40 px-4 py-3 font-medium sm:table-cell">{t("tableDate")}</th>
                    <th scope="col" className="w-20 px-3 py-3 text-right font-medium">{t("viewsLabel")}</th>
                    <th scope="col" className="w-16 px-3 py-3 text-right font-medium">{t("recommend")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => {
                    const shown = withBoost(row);
                    const date = row.publishedAt ? formatGuideDate(row.publishedAt, locale) : "";
                    return (
                      <tr key={row.id} className="border-b border-border last:border-b-0 hover:bg-bg-elevated/60">
                        <td className="hidden px-4 py-3.5 text-center tabular-nums text-fg-subtle sm:table-cell">
                          {total - (page - 1) * GUIDE_PAGE_SIZE - index}
                        </td>
                        <td className="px-4 py-3.5">
                          <Link href={`/guide/${row.slug}`} className="line-clamp-2 break-keep text-fg hover:text-accent">
                            {row.title}
                          </Link>
                          <span className="mt-1 block text-xs text-fg-subtle sm:hidden">{date}</span>
                        </td>
                        <td className="hidden px-4 py-3.5 text-fg-muted sm:table-cell">{date}</td>
                        <td className="px-3 py-3.5 text-right tabular-nums text-fg-muted">
                          {shown.viewCount.toLocaleString("ko-KR")}
                        </td>
                        <td className="px-3 py-3.5 text-right tabular-nums text-fg-muted">
                          {shown.likeCount.toLocaleString("ko-KR")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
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
