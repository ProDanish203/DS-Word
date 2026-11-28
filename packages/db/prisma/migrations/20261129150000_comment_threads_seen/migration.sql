-- AlterTable
ALTER TABLE "DocumentComment" ADD COLUMN "parentId" TEXT,
ADD COLUMN "resolvedAt" TIMESTAMP(3),
ADD COLUMN "resolvedById" TEXT,
ADD COLUMN "deletedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "DocumentComment_documentId_parentId_idx" ON "DocumentComment"("documentId", "parentId");

-- AddForeignKey
ALTER TABLE "DocumentComment" ADD CONSTRAINT "DocumentComment_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "DocumentComment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentComment" ADD CONSTRAINT "DocumentComment_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "DocumentCommentSeen" (
    "id" TEXT NOT NULL,
    "commentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "seenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocumentCommentSeen_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DocumentCommentSeen_commentId_userId_key" ON "DocumentCommentSeen"("commentId", "userId");

-- CreateIndex
CREATE INDEX "DocumentCommentSeen_commentId_idx" ON "DocumentCommentSeen"("commentId");

-- CreateIndex
CREATE INDEX "DocumentCommentSeen_userId_idx" ON "DocumentCommentSeen"("userId");

-- AddForeignKey
ALTER TABLE "DocumentCommentSeen" ADD CONSTRAINT "DocumentCommentSeen_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "DocumentComment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentCommentSeen" ADD CONSTRAINT "DocumentCommentSeen_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;