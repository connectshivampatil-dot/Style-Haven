import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, complaintsTable } from "@workspace/db";

const router: IRouter = Router();

function serializeComplaint(c: typeof complaintsTable.$inferSelect) {
  return {
    ...c,
    adminReply: c.adminReply ?? null,
    createdAt: c.createdAt.toISOString(),
    repliedAt: c.repliedAt ? c.repliedAt.toISOString() : null,
  };
}

router.get("/complaints", async (_req, res): Promise<void> => {
  const complaints = await db.select().from(complaintsTable).orderBy(complaintsTable.createdAt);
  res.json(complaints.map(serializeComplaint));
});

router.post("/complaints", async (req, res): Promise<void> => {
  const { userMobile, userName, subject, message } = req.body;
  if (!userMobile || !userName || !subject || !message) {
    res.status(400).json({ error: "All fields are required" });
    return;
  }
  const [complaint] = await db.insert(complaintsTable).values({
    userMobile,
    userName,
    subject,
    message,
  }).returning();
  res.status(201).json(serializeComplaint(complaint));
});

router.get("/complaints/by-mobile/:mobile", async (req, res): Promise<void> => {
  const { mobile } = req.params;
  const complaints = await db.select().from(complaintsTable).where(eq(complaintsTable.userMobile, mobile)).orderBy(complaintsTable.createdAt);
  res.json(complaints.map(serializeComplaint));
});

router.post("/complaints/:id/reply", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { reply } = req.body;
  if (!reply) { res.status(400).json({ error: "Reply is required" }); return; }
  const [complaint] = await db.update(complaintsTable).set({
    adminReply: reply,
    replied: true,
    readByUser: false,
    repliedAt: new Date(),
  }).where(eq(complaintsTable.id, id)).returning();
  if (!complaint) { res.status(404).json({ error: "Complaint not found" }); return; }
  res.json(serializeComplaint(complaint));
});

router.post("/complaints/:id/read", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [complaint] = await db.update(complaintsTable).set({ readByUser: true }).where(eq(complaintsTable.id, id)).returning();
  if (!complaint) { res.status(404).json({ error: "Complaint not found" }); return; }
  res.json(serializeComplaint(complaint));
});

export default router;
