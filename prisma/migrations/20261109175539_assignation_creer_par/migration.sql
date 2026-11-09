/*
  Warnings:

  - Added the required column `createdBy` to the `Assignation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Assignation" ADD COLUMN     "createdBy" TEXT NOT NULL;
