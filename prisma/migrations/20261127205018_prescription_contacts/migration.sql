/*
  Warnings:

  - You are about to drop the column `contact` on the `prescriptions` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `prescriptions` table. All the data in the column will be lost.
  - Added the required column `email` to the `prescriptions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `whatsapp` to the `prescriptions` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "prescriptions" DROP COLUMN "contact",
DROP COLUMN "name",
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "productId" TEXT,
ADD COLUMN     "productTitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "whatsapp" TEXT NOT NULL;
