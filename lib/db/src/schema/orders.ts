import { pgTable, text, serial, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderId: text("order_id").notNull().unique(),
  trackingCode: text("tracking_code").notNull().default(""),
  userMobile: text("user_mobile").notNull().default(""),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull(),
  productPrice: real("product_price").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerAddress: text("customer_address").notNull(),
  customerPincode: text("customer_pincode").notNull(),
  selectedSize: text("selected_size").notNull(),
  status: text("status").notNull().default("Pending"),
  estimatedDelivery: text("estimated_delivery"),
  adminNotes: text("admin_notes"),
  paymentStatus: text("payment_status").notNull().default("Pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
