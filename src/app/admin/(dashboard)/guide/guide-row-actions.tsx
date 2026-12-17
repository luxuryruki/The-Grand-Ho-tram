"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";

export function GuideRowActions({ id, slug, isPublished }: { id: string; slug: string; isPublished: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function request(init: RequestInit) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/guide/${id}`, init);
      if (!res.ok) alert("처리하지 못했습니다. 다시 시도해 주세요.");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const iconButton =
    "flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-bg-elevated-2 hover:text-fg disabled:opacity-50";

  return (
    <div className="flex items-center justify-end gap-1.5">
      <Link
        href={`/admin/guide/${id}`}
        className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-fg-muted transition-colors hover:bg-bg-elevated-2 hover:text-fg"
      >
        <Pencil size={13} />
        수정
      </Link>
      <a href={`/guide/${slug}`} target="_blank" rel="noopener" title="글 보기" className={iconButton}>
        <ExternalLink size={15} />
      </a>
      <button
        type="button"
        disabled={loading}
        title={isPublished ? "비공개로 전환" : "공개로 전환"}
        onClick={() =>
          request({
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isPublished: !isPublished }),
          })
        }
        className={iconButton}
      >
        {isPublished ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
      <button
        type="button"
        disabled={loading}
        title="삭제"
        onClick={() => {
          if (confirm("이 글을 삭제하시겠습니까? 되돌릴 수 없습니다.")) request({ method: "DELETE" });
        }}
        className={`${iconButton} hover:bg-danger/10 hover:text-danger`}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
