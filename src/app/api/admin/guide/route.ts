import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { guideCreateSchema } from "@/lib/guide";
import { uniqueGuideSlug } from "@/lib/guide-slug";

/** 가이드 글 등록 (관리자 전용) */
export async function POST(request: Request) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = guideCreateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다." }, { status: 400 });
  }
  const { category, title, slug, summary, body, coverUrl, isPublished } = parsed.data;

  const post = await prisma.guidePost.create({
    data: {
      category,
      title,
      slug: await uniqueGuideSlug(slug || title),
      summary: summary || null,
      body,
      coverUrl: coverUrl || null,
      isPublished,
      publishedAt: isPublished ? new Date() : null,
    },
  });

  return NextResponse.json({ post }, { status: 201 });
}
