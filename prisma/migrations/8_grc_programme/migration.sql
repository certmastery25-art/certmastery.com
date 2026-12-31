-- CreateEnum
CREATE TYPE "NseQuestionStyle" AS ENUM ('SCENARIO', 'CONCEPTUAL', 'PRACTICAL', 'ANALYTICAL');

-- AlterEnum
ALTER TYPE "NseProgramme" ADD VALUE 'GRC';

-- AlterTable
ALTER TABLE "NseQuestion" ADD COLUMN     "learningObjective" TEXT,
ADD COLUMN     "style" "NseQuestionStyle";

-- CreateTable
CREATE TABLE "NseBookmark" (
    "userId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NseBookmark_pkey" PRIMARY KEY ("userId","questionId")
);

-- CreateIndex
CREATE INDEX "NseBookmark_userId_createdAt_idx" ON "NseBookmark"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "NseBookmark" ADD CONSTRAINT "NseBookmark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NseBookmark" ADD CONSTRAINT "NseBookmark_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "NseQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

