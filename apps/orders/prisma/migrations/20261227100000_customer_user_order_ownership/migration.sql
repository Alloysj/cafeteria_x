ALTER TABLE "orders"."orders"
ADD COLUMN "customer_user_id" TEXT;

CREATE INDEX "orders_customer_user_id_created_at_idx"
ON "orders"."orders"("customer_user_id", "created_at");
