import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { GuideEditor } from "../guide-editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "가이드 글 수정" };

export default async function EditGuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await prisma.guidePost.findUnique({ where: { id } });
  if (!post) notFound();

  return (
    <GuideEditor
      postId={post.id}
      initial={{
        category: post.category,
        title: post.title,
        slug: post.slug,
        summary: post.summary ?? "",
        body: post.body,
        coverUrl: post.coverUrl ?? "",
        isPublished: post.isPublished,
      }}
    />
  );
}
