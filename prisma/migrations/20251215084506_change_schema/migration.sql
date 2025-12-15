/*
  Warnings:

  - You are about to drop the column `amount` on the `Envelope` table. All the data in the column will be lost.
  - Added the required column `name` to the `Envelope` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Envelope" DROP COLUMN "amount",
ADD COLUMN     "balance" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "name" TEXT NOT NULL;
