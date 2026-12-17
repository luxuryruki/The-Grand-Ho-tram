-- CreateTable
CREATE TABLE "GuidePost" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "body" TEXT NOT NULL,
    "coverUrl" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuidePost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuideLike" (
    "postId" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GuideLike_pkey" PRIMARY KEY ("postId","visitorId")
);

-- CreateIndex
CREATE UNIQUE INDEX "GuidePost_slug_key" ON "GuidePost"("slug");

-- CreateIndex
CREATE INDEX "GuidePost_isPublished_publishedAt_idx" ON "GuidePost"("isPublished", "publishedAt");

-- AddForeignKey
ALTER TABLE "GuideLike" ADD CONSTRAINT "GuideLike_postId_fkey" FOREIGN KEY ("postId") REFERENCES "GuidePost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Supabase의 공개 API(anon 키)로는 읽고 쓸 수 없게 합니다. 서버(Prisma)는 영향을 받지 않습니다.
ALTER TABLE "GuidePost" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GuideLike" ENABLE ROW LEVEL SECURITY;
