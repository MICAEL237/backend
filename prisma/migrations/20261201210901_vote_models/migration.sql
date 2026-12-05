/*
  Warnings:

  - The values [rejetter] on the enum `status` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "status_new" AS ENUM ('reçus', 'en_cours', 'refusé', 'resolus');
ALTER TABLE "public"."Signalemment" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Signalemment" ALTER COLUMN "status" TYPE "status_new" USING ("status"::text::"status_new");
ALTER TYPE "status" RENAME TO "status_old";
ALTER TYPE "status_new" RENAME TO "status";
DROP TYPE "public"."status_old";
ALTER TABLE "Signalemment" ALTER COLUMN "status" SET DEFAULT 'reçus';
COMMIT;

-- CreateTable
CREATE TABLE "Vote" (
    "userId" TEXT NOT NULL,
    "signalementId" TEXT NOT NULL,
    "vote" BOOLEAN NOT NULL,
    "dateVote" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vote_pkey" PRIMARY KEY ("userId","signalementId")
);

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_signalementId_fkey" FOREIGN KEY ("signalementId") REFERENCES "Signalemment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
