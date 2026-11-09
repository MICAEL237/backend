/*
  Warnings:

  - Made the column `description` on table `Signalemment` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Signalemment" ADD COLUMN     "lieu" TEXT,
ALTER COLUMN "description" SET NOT NULL;
