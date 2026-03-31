import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, bannersTable } from "@workspace/db";

const router: IRouter = Router();

function serializeBanner(b: typeof bannersTable.$inferSelect) {
  return {
    ...b,
    createdAt: b.createdAt.toISOString(),
  };
}

router.get("/banners", async (_req, res): Promise<void> => {
  const banners = await db.select().from(bannersTable).orderBy(bannersTable.sortOrder);
  res.json(banners.map(serializeBanner));
});

router.post("/banners", async (req, res): Promise<void> => {
  const { title = "", subtitle = "", image, link = "/", active = true, sortOrder = 0 } = req.body;
  if (!image) {
    res.status(400).json({ error: "Image is required" });
    return;
  }
  const [banner] = await db.insert(bannersTable).values({ title, subtitle, image, link, active, sortOrder }).returning();
  res.status(201).json(serializeBanner(banner));
});

router.put("/banners/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { title, subtitle, image, link, active, sortOrder } = req.body;
  const update: Partial<typeof bannersTable.$inferInsert> = {};
  if (title !== undefined) update.title = title;
  if (subtitle !== undefined) update.subtitle = subtitle;
  if (image !== undefined) update.image = image;
  if (link !== undefined) update.link = link;
  if (active !== undefined) update.active = active;
  if (sortOrder !== undefined) update.sortOrder = sortOrder;
  const [banner] = await db.update(bannersTable).set(update).where(eq(bannersTable.id, id)).returning();
  if (!banner) { res.status(404).json({ error: "Banner not found" }); return; }
  res.json(serializeBanner(banner));
});

router.delete("/banners/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(bannersTable).where(eq(bannersTable.id, id));
  res.json({ success: true });
});

export default router;
