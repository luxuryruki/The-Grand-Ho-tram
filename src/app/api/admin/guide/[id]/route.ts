import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { deleteEventImageFile } from "@/lib/supabase";
import { guidePatchSchema } from "@/lib/guide";
import { uniqueGuideSlug } from "@/lib/guide-slug";

type Params = { params: Promise<{ id: string }> };

/** 가이드 글 수정. 보낸 항목만 바꿉니다(목록의 공개/비공개 전환은 isPublished만 보냅니다). */
export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const parsed = guidePatchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다." }, { status: 400 });
  }
  const existing = await prisma.guidePost.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const input = parsed.data;
  const post = await prisma.guidePost.update({
    where: { id },
    data: {
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.slug !== undefined
        ? { slug: await uniqueGuideSlug(input.slug || input.title || existing.title, id) }
        : {}),
      ...(input.summary !== undefined ? { summary: input.summary || null } : {}),
      ...(input.body !== undefined ? { body: input.body } : {}),
      ...(input.coverUrl !== undefined ? { coverUrl: input.coverUrl || null } : {}),
      ...(input.isPublished !== undefined
        ? {
            isPublished: input.isPublished,
            // 처음 공개한 날짜를 작성일로 유지합니다.
            publishedAt: existing.publishedAt ?? (input.isPublished ? new Date() : null),
          }
        : {}),
    },
  });

  return NextResponse.json({ post });
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const post = await prisma.guidePost.findUnique({ where: { id } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.guidePost.delete({ where: { id } });

  // 이 글에 올린 이미지도 함께 지웁니다(실패해도 삭제는 유지). 다른 글이 같은 이미지를 쓰면 남겨 둡니다.
  const urls = new Set(
    [post.coverUrl, ...Array.from(post.body.matchAll(/!\[[^\]]*\]\((https:[^)\s]+)/g), (m) => m[1])].filter(
      (u): u is string => Boolean(u && u.includes("/guide/"))
    )
  );
  for (const url of urls) {
    const used = await prisma.guidePost.count({ where: { OR: [{ coverUrl: url }, { body: { contains: url } }] } });
    if (used === 0) await deleteEventImageFile(url);
  }

  return NextResponse.json({ ok: true });
}
