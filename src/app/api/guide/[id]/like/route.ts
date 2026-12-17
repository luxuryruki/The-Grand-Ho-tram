import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { guideBoost } from "@/lib/guide-boost";
import { prisma } from "@/lib/prisma";
import { GUIDE_VISITOR_COOKIE } from "@/lib/guide-visitor";

/** 추천하기 / 추천 취소. 같은 브라우저는 글 하나에 한 번만 추천할 수 있습니다. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await prisma.guidePost.findFirst({
    where: { id, isPublished: true },
    select: { id: true, publishedAt: true },
  });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const jar = await cookies();
  const visitorId = jar.get(GUIDE_VISITOR_COOKIE)?.value || randomUUID();
  const key = { postId_visitorId: { postId: id, visitorId } };

  // 추천 기록과 추천 수를 한 번에 맞춥니다.
  const result = await prisma.$transaction(async (tx) => {
    const liked = await tx.guideLike.findUnique({ where: key });
    if (liked) await tx.guideLike.delete({ where: key });
    else await tx.guideLike.create({ data: { postId: id, visitorId } });
    const likeCount = await tx.guideLike.count({ where: { postId: id } });
    // updatedAt(글 수정일)은 그대로 두고 추천 수만 바꿉니다.
    await tx.$executeRaw`UPDATE "GuidePost" SET "likeCount" = ${likeCount} WHERE "id" = ${id}`;
    return { liked: !liked, likeCount };
  });

  const response = NextResponse.json({ ...result, likeCount: result.likeCount + guideBoost(post).likes });
  response.cookies.set(GUIDE_VISITOR_COOKIE, visitorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return response;
}
