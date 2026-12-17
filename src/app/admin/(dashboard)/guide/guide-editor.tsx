"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Link2,
  List,
  Quote,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { GuideMarkdown } from "@/components/guide/markdown";
import { GUIDE_CATEGORIES, slugify } from "@/lib/guide";
import { shrinkImage } from "@/lib/shrink-image";

export type GuideFormValues = {
  category: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  coverUrl: string;
  isPublished: boolean;
};

const EMPTY: GuideFormValues = { category: "", title: "", slug: "", summary: "", body: "", coverUrl: "", isPublished: false };

/** 본문 서식 버튼: 앞뒤에 붙일 기호와 예시 글. block은 줄 단위 서식입니다. */
const TOOLS: { label: string; icon: LucideIcon; before: string; after: string; sample: string; block: boolean }[] = [
  { label: "소제목", icon: Heading2, before: "## ", after: "", sample: "소제목", block: true },
  { label: "작은 소제목", icon: Heading3, before: "### ", after: "", sample: "작은 소제목", block: true },
  { label: "굵게", icon: Bold, before: "**", after: "**", sample: "강조할 글", block: false },
  { label: "목록", icon: List, before: "- ", after: "", sample: "목록 항목", block: true },
  { label: "인용", icon: Quote, before: "> ", after: "", sample: "인용할 글", block: true },
  { label: "링크", icon: Link2, before: "[", after: "](https://)", sample: "링크 글자", block: false },
];

const inputClass =
  "w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-sm text-fg focus:border-border-strong focus:outline-none";

async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", await shrinkImage(file));
  const res = await fetch("/api/admin/guide/upload", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "이미지 업로드에 실패했습니다.");
  return data.url as string;
}

/** 가이드 글 작성·수정 화면. postId가 없으면 새 글입니다. */
export function GuideEditor({ postId, initial = EMPTY }: { postId?: string; initial?: GuideFormValues }) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bodyImageRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(initial);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);

  // 쓰던 글을 저장하지 않고 창을 닫으려 하면 한 번 물어봅니다.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (patch: Partial<GuideFormValues>) => {
    setDirty(true);
    setValues((v) => ({ ...v, ...patch }));
  };

  /** 본문에서 선택한 부분을 감싸거나, 커서 위치에 넣습니다. */
  function insert(before: string, after = "", placeholder = "", block = false) {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end, value } = el;
    const selected = value.slice(start, end) || placeholder;
    // 제목·목록·사진처럼 줄 단위 서식은 앞에 빈 줄을 둡니다.
    const lead = block && start > 0 && !value.slice(0, start).endsWith("\n\n")
      ? value.slice(0, start).endsWith("\n") ? "\n" : "\n\n"
      : "";
    const next = value.slice(0, start) + lead + before + selected + after + value.slice(end);
    update({ body: next });
    requestAnimationFrame(() => {
      el.focus();
      const from = start + lead.length + before.length;
      el.setSelectionRange(from, from + selected.length);
    });
  }

  async function handleBodyImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file);
      const el = textareaRef.current;
      if (el) {
        // 선택해 둔 글자가 사진 설명으로 바뀌지 않도록, 선택 영역 뒤에 넣습니다.
        el.setSelectionRange(el.selectionEnd, el.selectionEnd);
        insert("![", `](${url})\n\n`, "사진 설명", true);
      } else {
        // 올리는 동안 미리보기로 넘어간 경우에는 본문 끝에 붙입니다.
        setDirty(true);
        setValues((v) => ({ ...v, body: `${v.body.trimEnd()}\n\n![사진 설명](${url})\n\n` }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "이미지 업로드에 실패했습니다.");
    } finally {
      setUploading(false);
    }
  }

  async function handleCover(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      update({ coverUrl: await uploadImage(file) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "이미지 업로드에 실패했습니다.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!values.body.trim()) {
      setError("본문을 입력해 주세요.");
      setTab("write");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(postId ? `/api/admin/guide/${postId}` : "/api/admin/guide", {
        method: postId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: values.category,
          title: values.title,
          // 비워 두면 제목으로 만듭니다. 수정할 때는 바꾼 경우에만 보냅니다.
          ...(!postId || values.slug !== initial.slug ? { slug: values.slug } : {}),
          summary: values.summary || null,
          body: values.body,
          coverUrl: values.coverUrl || null,
          isPublished: values.isPublished,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "저장에 실패했습니다.");
        return;
      }
      setDirty(false);
      router.push("/admin/guide");
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <Link href="/admin/guide" className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
        <ArrowLeft size={15} />
        가이드 목록
      </Link>
      <h1 className="mt-4 text-2xl font-semibold text-fg">{postId ? "가이드 글 수정" : "새 가이드 글"}</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 rounded-2xl border border-border bg-bg-elevated p-6">
        <div>
          <label htmlFor="g-category" className="mb-1.5 block text-sm text-fg-muted">
            카테고리 (관리용, 방문자에게는 보이지 않습니다)
          </label>
          <select
            id="g-category"
            required
            value={values.category}
            onChange={(e) => update({ category: e.target.value })}
            className={inputClass}
          >
            <option value="" disabled>
              카테고리를 선택하세요
            </option>
            {GUIDE_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="g-title" className="mb-1.5 block text-sm text-fg-muted">
            제목
          </label>
          <input
            id="g-title"
            required
            maxLength={100}
            value={values.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="예: 호치민에서 호짬 가는 법 총정리"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="g-slug" className="mb-1.5 block text-sm text-fg-muted">
            주소 (선택)
          </label>
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-sm text-fg-subtle">/guide/</span>
            <input
              id="g-slug"
              maxLength={100}
              value={values.slug}
              onChange={(e) => update({ slug: e.target.value })}
              placeholder={slugify(values.title) || "제목으로 자동 생성"}
              className={inputClass}
            />
          </div>
          <p className="mt-1.5 text-xs text-fg-subtle">
            {postId
              ? "주소를 바꾸면 이전 주소로는 글이 열리지 않습니다. 공개한 뒤에는 바꾸지 않는 것이 좋습니다."
              : "비워 두면 제목으로 만듭니다."}
          </p>
        </div>

        <div>
          <label htmlFor="g-summary" className="mb-1.5 block text-sm text-fg-muted">
            요약 (선택, 목록과 검색 결과에 보입니다) · {values.summary.length}/200
          </label>
          <textarea
            id="g-summary"
            rows={2}
            maxLength={200}
            value={values.summary}
            onChange={(e) => update({ summary: e.target.value })}
            placeholder="비워 두면 본문 앞부분을 보여 줍니다."
            className={inputClass}
          />
        </div>

        <div>
          <span className="mb-1.5 block text-sm text-fg-muted">대표 이미지 (선택, 목록과 공유 미리보기에 보입니다)</span>
          <div className="flex flex-wrap items-start gap-3">
            {values.coverUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={values.coverUrl} alt="대표 이미지" className="h-28 w-44 rounded-xl object-cover" />
            )}
            <label className="flex h-28 w-32 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-strong text-xs text-fg-subtle hover:border-accent hover:text-accent">
              <ImagePlus size={20} />
              {values.coverUrl ? "바꾸기" : "이미지 선택"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={handleCover} />
            </label>
            {values.coverUrl && (
              <button
                type="button"
                onClick={() => update({ coverUrl: "" })}
                className="flex items-center gap-1.5 text-xs text-fg-muted hover:text-danger"
              >
                <Trash2 size={13} />
                빼기
              </button>
            )}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm text-fg-muted">본문</span>
            <div className="flex gap-1 rounded-full border border-border p-1 text-xs">
              {(["write", "preview"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-full px-3 py-1 ${tab === key ? "bg-accent text-accent-fg" : "text-fg-muted"}`}
                >
                  {key === "write" ? "작성" : "미리보기"}
                </button>
              ))}
            </div>
          </div>

          {tab === "write" ? (
            <>
              <div className="flex flex-wrap gap-1 rounded-t-lg border border-b-0 border-border bg-bg px-2 py-1.5">
                {TOOLS.map(({ label, icon: Icon, before, after, sample, block }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => insert(before, after, sample, block)}
                    title={label}
                    aria-label={label}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-fg-muted hover:bg-bg-elevated-2 hover:text-fg"
                  >
                    <Icon size={15} />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => bodyImageRef.current?.click()}
                  disabled={uploading}
                  className="flex h-8 items-center gap-1.5 rounded-md px-2 text-xs text-fg-muted hover:bg-bg-elevated-2 hover:text-fg disabled:opacity-50"
                >
                  <ImagePlus size={15} />
                  {uploading ? "올리는 중..." : "사진 넣기"}
                </button>
                <input
                  ref={bodyImageRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleBodyImage}
                />
              </div>
              <textarea
                ref={textareaRef}
                aria-label="본문"
                rows={18}
                value={values.body}
                onChange={(e) => update({ body: e.target.value })}
                placeholder={"본문을 입력하세요.\n\n## 소제목을 나누면 읽기 좋고 검색에도 유리합니다."}
                className={`${inputClass} rounded-t-none leading-7`}
              />
            </>
          ) : (
            <div className="min-h-64 rounded-lg border border-border bg-bg px-5 py-2">
              {values.body.trim() ? (
                <GuideMarkdown body={values.body} />
              ) : (
                <p className="py-6 text-sm text-fg-subtle">본문을 입력하면 여기에서 미리 볼 수 있습니다.</p>
              )}
            </div>
          )}
        </div>

        <label className="flex items-start gap-2.5 text-sm text-fg">
          <input
            type="checkbox"
            checked={values.isPublished}
            onChange={(e) => update({ isPublished: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-border-strong accent-accent"
          />
          <span>
            공개하기
            <span className="mt-0.5 block text-xs text-fg-subtle">끄면 임시 저장 상태이고, 관리자만 볼 수 있습니다.</span>
          </span>
        </label>

        {error && <p className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

        <button
          type="submit"
          disabled={saving || uploading}
          className="h-11 w-full rounded-full bg-accent text-sm font-medium text-accent-fg hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "저장 중..." : values.isPublished ? "저장하고 공개" : "임시 저장"}
        </button>
      </form>
    </div>
  );
}
