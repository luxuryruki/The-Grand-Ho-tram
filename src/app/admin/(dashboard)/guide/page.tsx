import Link from "next/link";
import { Plus } from "lucide-react";
import { formatGuideDate, guideCategoryLabel } from "@/lib/guide";
import { prisma } from "@/lib/prisma";
import { GuideRowActions } from "./guide-row-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "호짬 가이드 관리" };

export default async function AdminGuidePage() {
  const posts = await prisma.guidePost.findMany({
    orderBy: [{ createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      category: true,
      title: true,
      isPublished: true,
      publishedAt: true,
      viewCount: true,
      likeCount: true,
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-fg">호짬 가이드 관리</h1>
          <p className="mt-1 text-sm text-fg-muted">검색으로 방문자가 들어오는 정보 글을 작성하고 관리합니다.</p>
        </div>
        <Link
          href="/admin/guide/new"
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-medium text-accent-fg hover:opacity-90"
        >
          <Plus size={16} />
          새 글
        </Link>
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-border bg-bg-elevated text-xs uppercase tracking-wide text-fg-subtle">
            <tr>
              <th className="px-4 py-3">카테고리</th>
              <th className="px-4 py-3">제목</th>
              <th className="px-4 py-3">상태</th>
              <th className="px-4 py-3">작성일</th>
              <th className="px-4 py-3 text-right">조회</th>
              <th className="px-4 py-3 text-right">추천</th>
              <th className="px-4 py-3 text-right">작업</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-fg-muted">
                  등록된 글이 없습니다. 오른쪽 위 &quot;새 글&quot;로 첫 글을 작성해 보세요.
                </td>
              </tr>
            )}
            {posts.map((post) => (
              <tr key={post.id} className="border-b border-border last:border-b-0">
                <td className="whitespace-nowrap px-4 py-3 text-fg-muted">{guideCategoryLabel(post.category)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/guide/${post.id}`} className="font-medium text-fg hover:text-accent">
                    {post.title}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      post.isPublished
                        ? "rounded-full bg-success/15 px-2.5 py-1 text-xs text-success"
                        : "rounded-full bg-bg-elevated-2 px-2.5 py-1 text-xs text-fg-subtle"
                    }
                  >
                    {post.isPublished ? "공개" : "임시 저장"}
                  </span>
                </td>
                <td className="px-4 py-3 text-fg-muted">
                  {post.publishedAt ? formatGuideDate(post.publishedAt, "ko") : "-"}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-fg-muted">{post.viewCount.toLocaleString("ko-KR")}</td>
                <td className="px-4 py-3 text-right tabular-nums text-fg-muted">{post.likeCount.toLocaleString("ko-KR")}</td>
                <td className="px-4 py-3">
                  <GuideRowActions id={post.id} slug={post.slug} isPublished={post.isPublished} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
