import { Router, type IRouter } from "express";
import { eq, ilike, gte, lte, and, ne, type SQL } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import {
  GetProductsResponse,
  GetProductResponse,
  CreateProductBody,
  UpdateProductBody,
  GetProductParams,
  UpdateProductParams,
  DeleteProductParams,
  DeleteProductResponse,
  GetProductsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const query = GetProductsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  const { category, minPrice, maxPrice, search, stockStatus } = query.data;

  const conditions: SQL[] = [];

  if (stockStatus) {
    conditions.push(eq(productsTable.stockStatus, stockStatus));
  } else {
    conditions.push(ne(productsTable.stockStatus, "archived"));
  }
  if (category && category !== "All") {
    conditions.push(eq(productsTable.category, category));
  }
  if (minPrice !== undefined) {
    conditions.push(gte(productsTable.price, minPrice));
  }
  if (maxPrice !== undefined) {
    conditions.push(lte(productsTable.price, maxPrice));
  }
  if (search) {
    conditions.push(ilike(productsTable.name, `%${search}%`));
  }

  const products = await db.select().from(productsTable).where(and(...conditions)).orderBy(productsTable.id);
  res.json(GetProductsResponse.parse(products.map(p => ({ ...p, createdAt: p.createdAt.toISOString() }))));
});

router.post("/products", async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    stockStatus: parsed.data.stockStatus || "in_stock",
  }).returning();
  res.status(201).json(GetProductResponse.parse({ ...product, createdAt: product.createdAt.toISOString() }));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, params.data.id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(GetProductResponse.parse({ ...product, createdAt: product.createdAt.toISOString() }));
});

router.put("/products/:id", async (req, res): Promise<void> => {
  const params = UpdateProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [product] = await db.update(productsTable).set(parsed.data).where(eq(productsTable.id, params.data.id)).returning();
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(GetProductResponse.parse({ ...product, createdAt: product.createdAt.toISOString() }));
});

router.delete("/products/:id", async (req, res): Promise<void> => {
  const params = DeleteProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [product] = await db.delete(productsTable).where(eq(productsTable.id, params.data.id)).returning();
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(DeleteProductResponse.parse({ success: true }));
});

export default router;
