import { Router, type IRouter } from "express";
import { eq, or, desc, sql } from "drizzle-orm";
import { db, ordersTable } from "@workspace/db";
import {
  GetOrderResponse,
  CreateOrderBody,
  UpdateOrderBody,
  GetOrderParams,
  UpdateOrderParams,
  GetOrdersByMobileParams,
  TrackOrderParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateOrderId(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  const last4 = digits.slice(-4).padStart(4, "0");
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(Math.random() * 100).toString().padStart(2, "0");
  return `ORD${last4}${ts}${rand}`;
}

function generateTrackingCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function serializeOrder(order: typeof ordersTable.$inferSelect) {
  return {
    ...order,
    estimatedDelivery: order.estimatedDelivery ?? null,
    adminNotes: order.adminNotes ?? null,
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || "1")));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || "15"))));
  const offset = (page - 1) * limit;

  const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable);
  const total = Number(countResult.count);
  const totalPages = Math.ceil(total / limit);

  const orders = await db.select().from(ordersTable)
    .orderBy(desc(ordersTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json({
    orders: orders.map(serializeOrder),
    total,
    page,
    limit,
    totalPages,
  });
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const orderId = generateOrderId(parsed.data.userMobile);
  const trackingCode = generateTrackingCode();

  const [order] = await db.insert(ordersTable).values({
    ...parsed.data,
    orderId,
    trackingCode,
    status: "Pending",
    paymentStatus: "Pending",
  }).returning();

  res.status(201).json(GetOrderResponse.parse(serializeOrder(order)));
});

router.get("/orders/by-mobile/:mobile", async (req, res): Promise<void> => {
  const params = GetOrdersByMobileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.userMobile, params.data.mobile))
    .orderBy(desc(ordersTable.createdAt));
  res.json(orders.map(serializeOrder));
});

router.get("/orders/track/:code", async (req, res): Promise<void> => {
  const params = TrackOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const code = params.data.code;
  const [order] = await db.select().from(ordersTable).where(
    or(eq(ordersTable.orderId, code), eq(ordersTable.trackingCode, code))
  );
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(GetOrderResponse.parse(serializeOrder(order)));
});

router.get("/orders/:orderId", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.orderId, params.data.orderId));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(GetOrderResponse.parse(serializeOrder(order)));
});

router.patch("/orders/:orderId", async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Partial<typeof ordersTable.$inferInsert> = {};
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.estimatedDelivery !== undefined) updateData.estimatedDelivery = parsed.data.estimatedDelivery;
  if (parsed.data.adminNotes !== undefined) updateData.adminNotes = parsed.data.adminNotes;
  if (parsed.data.paymentStatus !== undefined) updateData.paymentStatus = parsed.data.paymentStatus;

  const [order] = await db.update(ordersTable).set(updateData).where(eq(ordersTable.orderId, params.data.orderId)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(GetOrderResponse.parse(serializeOrder(order)));
});

export default router;
