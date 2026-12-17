import { z } from "zod";

// 호짬 가이드 공통 규칙: 주소(slug), 요약, 입력 검증. 서버와 브라우저에서 함께 씁니다.

/** 목록 위쪽 카드에 보이는 최신 글 수 */
export const GUIDE_CARD_COUNT = 10;
/** 아래 전체 글 표의 한 페이지 글 수 */
export const GUIDE_PAGE_SIZE = 10;

/**
 * 글 카테고리. 관리자에서만 보이는 내부 분류이며 방문자 화면에는 표시하지 않습니다.
 * key는 DB에 저장되므로 바꾸지 말고, 새 카테고리는 여기에 추가합니다.
 */
export const GUIDE_CATEGORIES = [
  { key: "hotel", label: "호텔" },
  { key: "golf", label: "골프" },
  { key: "event", label: "이벤트" },
  { key: "casino", label: "카지노" },
  { key: "dining", label: "식당" },
  { key: "attraction", label: "주변 관광지" },
  { key: "transport", label: "교통" },
  { key: "etc", label: "기타" },
] as const;

type GuideCategory = (typeof GUIDE_CATEGORIES)[number]["key"];

const CATEGORY_KEYS = GUIDE_CATEGORIES.map((c) => c.key) as [GuideCategory, ...GuideCategory[]];

export function guideCategoryLabel(key: string): string {
  return GUIDE_CATEGORIES.find((c) => c.key === key)?.label ?? "기타";
}

/** 제목을 주소용 이름으로 바꿉니다. 한글·영문·숫자만 남기고 띄어쓰기는 "-"로 잇습니다. */
export function slugify(input: string): string {
  return input
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^0-9a-z가-힣ㄱ-ㅎㅏ-ㅣ\s-]/g, " ")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/** 마크다운 기호를 걷어낸 본문 앞부분 */
export function excerpt(markdown: string, max = 150): string {
  const text = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_`~|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

export function formatGuideDate(date: Date | string, locale: string): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Seoul",
  }).format(typeof date === "string" ? new Date(date) : date);
}

const imageUrl = z.union([z.url({ protocol: /^https$/ }), z.literal(""), z.null()]).optional();

// 부분 수정(PATCH)에서 보내지 않은 값이 바뀌지 않도록 기본값을 두지 않습니다.
const guideFields = z.object({
  category: z.enum(CATEGORY_KEYS, "카테고리를 선택해 주세요."),
  title: z.string().trim().min(1, "제목을 입력해 주세요.").max(100, "제목은 100자까지 입력할 수 있습니다."),
  slug: z.string().trim().max(100).optional(),
  summary: z.string().trim().max(200, "요약은 200자까지 입력할 수 있습니다.").nullable().optional(),
  body: z.string().trim().min(1, "본문을 입력해 주세요.").max(100_000, "본문이 너무 깁니다."),
  coverUrl: imageUrl,
  isPublished: z.boolean(),
});

export const guideCreateSchema = guideFields.extend({ isPublished: z.boolean().default(false) });
export const guidePatchSchema = guideFields.partial();
