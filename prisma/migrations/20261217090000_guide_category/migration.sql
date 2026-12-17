-- 호짬 가이드 글 카테고리. 이미 있는 글은 "기타"가 됩니다.
ALTER TABLE "GuidePost" ADD COLUMN "category" TEXT NOT NULL DEFAULT 'etc';

CREATE INDEX "GuidePost_category_isPublished_publishedAt_idx" ON "GuidePost"("category", "isPublished", "publishedAt");
