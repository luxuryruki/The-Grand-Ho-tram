import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/session";
import { uploadEventImage } from "@/lib/supabase";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/** 가이드 본문·대표 이미지 업로드 (관리자 전용). 저장소의 guide/ 폴더에 올리고 공개 주소를 돌려줍니다. */
export async function POST(request: Request) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "이미지 파일이 필요합니다." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "jpg, png, webp, gif 형식만 업로드할 수 있습니다." }, { status: 400 });
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "이미지 용량은 8MB 이하만 가능합니다." }, { status: 400 });
  }

  try {
    return NextResponse.json({ url: await uploadEventImage(file, "guide") }, { status: 201 });
  } catch (err) {
    console.error("[admin/guide/upload] failed", err);
    const reason = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: `이미지 업로드 중 오류가 발생했습니다. (${reason})` }, { status: 500 });
  }
}
