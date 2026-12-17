import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { guideBoost } from "@/lib/guide-boost";
import { prisma } from "@/lib/prisma";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/session";

/**
 * 조회수 올리기. 같은 브라우저는 글 하나당 24시간에 한 번만 셉니다.
 * 관리자로 로그인한 상태에서 보는 것은 세지 않습니다. 화면을 실제로 연 브라우저만 호출하므로 대부분의 검색 로봇은 빠집니다.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await prisma.guidePost.findFirst({
    where: { id, isPublished: true },
    select: { id: true, publishedAt: true, viewCount: true },
  });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // 화면에 보이는 숫자에는 주간 가산분을 더합니다.
  const { views } = guideBoost(post);

  const jar = await cookies();
  const seenKey = `gs_${id}`;
  const isAdmin = await verifyAdminSessionToken(jar.get(ADMIN_SESSION_COOKIE)?.value);
  if (isAdmin || jar.get(seenKey)) return NextResponse.json({ viewCount: post.viewCount + views });

  // 조회만으로 글의 수정일(updatedAt, 사이트맵에 쓰임)이 바뀌지 않게 직접 올립니다.
  const [updated] = await prisma.$queryRaw<{ viewCount: number }[]>`
    UPDATE "GuidePost" SET "viewCount" = "viewCount" + 1 WHERE "id" = ${id} RETURNING "viewCount"`;
  const response = NextResponse.json({ viewCount: updated.viewCount + views });
  response.cookies.set(seenKey, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24,
    path: "/",
  });
  return response;
}
