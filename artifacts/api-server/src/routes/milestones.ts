import { Router } from "express";
import { db } from "@workspace/db";
import { milestonesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateMilestoneBody, UpdateMilestoneBody } from "@workspace/api-zod";

const router = Router();

function formatMilestone(m: typeof milestonesTable.$inferSelect) {
  return {
    ...m,
    completedAt: m.completedAt ? m.completedAt.toISOString() : null,
    createdAt: m.createdAt.toISOString(),
  };
}

// GET /milestones
router.get("/milestones", async (req, res) => {
  const milestones = await db.select().from(milestonesTable).orderBy(milestonesTable.createdAt);
  res.json(milestones.map(formatMilestone));
});

// POST /milestones
router.post("/milestones", async (req, res) => {
  const parsed = CreateMilestoneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [milestone] = await db
    .insert(milestonesTable)
    .values({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
    })
    .returning();

  res.status(201).json(formatMilestone(milestone));
});

// PATCH /milestones/:id
router.patch("/milestones/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const parsed = UpdateMilestoneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const data = parsed.data;
  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.completed !== undefined) {
    updateData.completed = data.completed;
    updateData.completedAt = data.completed ? new Date() : null;
  }

  const [updated] = await db
    .update(milestonesTable)
    .set(updateData)
    .where(eq(milestonesTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatMilestone(updated));
});

export default router;
