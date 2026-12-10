/*
  Warnings:

  - Added the required column `name` to the `orders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phone` to the `orders` table without a default value. This is not possible if the table is not empty.
  - Added the required column `zone` to the `orders` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "phone" TEXT NOT NULL,
ADD COLUMN     "zone" TEXT NOT NULL,
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "whatsapp" DROP NOT NULL,
ALTER COLUMN "subtotal" DROP DEFAULT,
ALTER COLUMN "deliveryFee" DROP DEFAULT,
ALTER COLUMN "total" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "orders_phone_idx" ON "orders"("phone");
