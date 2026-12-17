"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, ThumbsUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** 조회수 표시: 화면이 열리면 한 번 올립니다(같은 브라우저는 24시간에 한 번만 셉니다). */
export function ViewCount({ postId, initial, track }: { postId: string; initial: number; track: boolean }) {
  const t = useTranslations("guide");
  const [count, setCount] = useState(initial);

  const sent = useRef(false);

  useEffect(() => {
    // 효과가 두 번 실행되어도(개발 모드) 조회 요청은 한 번만 보냅니다.
    if (!track || sent.current) return;
    sent.current = true;
    fetch(`/api/guide/${postId}/view`, { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setCount(data.viewCount);
      })
      .catch(() => {});
  }, [postId, track]);

  return (
    <span className="flex items-center gap-1.5">
      <Eye size={15} aria-hidden />
      {t("views", { count: count.toLocaleString("ko-KR") })}
    </span>
  );
}

export function RecommendButton({
  postId,
  initialCount,
  initialLiked,
  disabled,
}: {
  postId: string;
  initialCount: number;
  initialLiked: boolean;
  disabled?: boolean;
}) {
  const t = useTranslations("guide");
  const [state, setState] = useState({ count: initialCount, liked: initialLiked });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function toggle() {
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch(`/api/guide/${postId}/like`, { method: "POST" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setState({ count: data.likeCount, liked: data.liked });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        disabled={busy || disabled}
        aria-pressed={state.liked}
        className={cn(
          "flex h-12 items-center gap-2.5 rounded-full border px-7 text-sm font-medium transition-colors disabled:opacity-60",
          state.liked
            ? "border-accent bg-accent text-accent-fg"
            : "border-accent/60 text-accent hover:bg-accent/10"
        )}
      >
        <ThumbsUp size={17} />
        {state.liked ? t("recommended") : t("recommend")}
        <span className="tabular-nums">{state.count.toLocaleString("ko-KR")}</span>
      </button>
      {failed && <p className="text-xs text-danger">{t("recommendError")}</p>}
    </div>
  );
}
