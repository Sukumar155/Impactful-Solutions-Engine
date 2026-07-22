import { Router } from "express";
import { db } from "@workspace/db";
import { profilesTable } from "@workspace/db";
import { UpdateMyProfileBody } from "@workspace/api-zod";

const router = Router();

// GET /profiles/me — always returns the single profile row (id=1)
router.get("/profiles/me", async (req, res) => {
  let profile = await db.query.profilesTable.findFirst();
  if (!profile) {
    const [created] = await db.insert(profilesTable).values({ name: "You" }).returning();
    profile = created;
  }
  res.json({
    ...profile,
    createdAt: profile.createdAt.toISOString(),
  });
});

// PUT /profiles/me
router.put("/profiles/me", async (req, res) => {
  const parsed = UpdateMyProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  let existing = await db.query.profilesTable.findFirst();
  if (!existing) {
    const [created] = await db.insert(profilesTable).values({ name: "You" }).returning();
    existing = created;
  }

  const data = parsed.data;
  const [updated] = await db
    .update(profilesTable)
    .set({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.age !== undefined && { age: data.age }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.background !== undefined && { background: data.background }),
      ...(data.educationLevel !== undefined && { educationLevel: data.educationLevel }),
      ...(data.goals !== undefined && { goals: data.goals }),
      ...(data.skills !== undefined && { skills: data.skills }),
      ...(data.interests !== undefined && { interests: data.interests }),
      ...(data.onboardingComplete !== undefined && { onboardingComplete: data.onboardingComplete }),
    })
    .returning();

  res.json({
    ...updated,
    createdAt: updated.createdAt.toISOString(),
  });
});

export default router;
