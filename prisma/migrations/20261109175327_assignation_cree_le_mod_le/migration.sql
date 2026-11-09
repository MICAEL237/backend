/*
  Warnings:

  - Added the required column `mod_le` to the `Assignation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Assignation" ADD COLUMN     "creer_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "mod_le" TIMESTAMP(3) NOT NULL;
