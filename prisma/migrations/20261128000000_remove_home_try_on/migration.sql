-- Remove Home Try-On feature
ALTER TABLE "products" DROP COLUMN "isHomeTryOn";

-- Orders are always purchases now; regular delivery still has a fee.
ALTER TABLE "orders" DROP COLUMN "type";

DROP TYPE "OrderType";
