import Image from "next/image";
import { Eye, ThumbsUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { excerpt, formatGuideDate } from "@/lib/guide";
import { withBoost } from "@/lib/guide-boost";

export type GuideCardData = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  body: string;
  coverUrl: string | null;
  publishedAt: Date | null;
  viewCount: number;
  likeCount: number;
};

export function GuideCard({ post: source, locale }: { post: GuideCardData; locale: string }) {
  const t = useTranslations("guide");
  const post = withBoost(source);

  return (
    <Link
      href={`/guide/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-bg-elevated transition-colors hover:border-accent/50"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-bg-elevated-2">
        <Image
          // 대표 이미지가 없으면 글자 없는 리조트 사진을 씁니다.
          src={post.coverUrl ?? "/hero/the-grand-ho-tram.webp"}
          alt=""
          fill
          // 위키미디어 사진은 이미 줄인 크기를 받으므로 서버에서 다시 처리하지 않습니다.
          unoptimized={post.coverUrl?.includes("wikimedia.org")}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h2 className="line-clamp-2 break-keep text-lg font-semibold leading-snug text-fg">{post.title}</h2>
        <p className="line-clamp-3 break-keep text-sm leading-relaxed text-fg-muted">
          {post.summary || excerpt(post.body, 120)}
        </p>
        <p className="mt-auto flex items-center gap-3 pt-2 text-xs text-fg-subtle">
          {post.publishedAt && <span>{formatGuideDate(post.publishedAt, locale)}</span>}
          <span className="ml-auto flex items-center gap-1">
            <Eye size={13} aria-hidden />
            <span className="sr-only">{t("viewsLabel")}</span>
            {post.viewCount.toLocaleString("ko-KR")}
          </span>
          <span className="flex items-center gap-1">
            <ThumbsUp size={13} aria-hidden />
            <span className="sr-only">{t("recommend")}</span>
            {post.likeCount.toLocaleString("ko-KR")}
          </span>
        </p>
      </div>
    </Link>
  );
}
