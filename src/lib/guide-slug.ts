import "server-only";
import { prisma } from "./prisma";
import { slugify } from "./guide";

/** 겹치지 않는 주소를 만듭니다. 같은 이름이 있으면 -2, -3… 을 붙입니다. */
export async function uniqueGuideSlug(source: string, exceptId?: string): Promise<string> {
  const base = slugify(source) || "guide";
  for (let n = 1; ; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const found = await prisma.guidePost.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!found || found.id === exceptId) return candidate;
  }
}
