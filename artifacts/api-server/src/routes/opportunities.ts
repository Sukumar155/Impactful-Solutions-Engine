import { Router } from "express";
import { db } from "@workspace/db";
import { opportunitiesTable, savedOpportunitiesTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";

const router = Router();

function formatOpp(opp: typeof opportunitiesTable.$inferSelect, savedIds: Set<number>) {
  return {
    ...opp,
    saved: savedIds.has(opp.id),
    deadline: opp.deadline ?? null,
    applicationUrl: opp.applicationUrl ?? null,
    createdAt: opp.createdAt.toISOString(),
  };
}

async function getSavedIds(): Promise<Set<number>> {
  const saved = await db.select().from(savedOpportunitiesTable);
  return new Set(saved.map((s) => s.opportunityId));
}

// GET /opportunities
router.get("/opportunities", async (req, res) => {
  const { category, search } = req.query as { category?: string; search?: string };
  let results = await db.select().from(opportunitiesTable);

  if (category) results = results.filter((o) => o.category === category);
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(
      (o) =>
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.provider.toLowerCase().includes(q)
    );
  }

  const savedIds = await getSavedIds();
  res.json(results.map((o) => formatOpp(o, savedIds)));
});

// GET /opportunities/recommended
router.get("/opportunities/recommended", async (req, res) => {
  const profile = await db.query.profilesTable.findFirst();
  let all = await db.select().from(opportunitiesTable);

  // Simple recommendation: prioritize based on profile interests
  if (profile?.interests?.length) {
    const interests = profile.interests.map((i) => i.toLowerCase());
    all.sort((a, b) => {
      const aScore = a.tags.filter((t) => interests.some((i) => t.toLowerCase().includes(i))).length;
      const bScore = b.tags.filter((t) => interests.some((i) => t.toLowerCase().includes(i))).length;
      return bScore - aScore;
    });
  }

  const savedIds = await getSavedIds();
  res.json(all.slice(0, 6).map((o) => formatOpp(o, savedIds)));
});

// GET /opportunities/categories
router.get("/opportunities/categories", async (req, res) => {
  const all = await db.select().from(opportunitiesTable);
  const counts: Record<string, number> = {};
  for (const opp of all) {
    counts[opp.category] = (counts[opp.category] || 0) + 1;
  }

  const iconMap: Record<string, string> = {
    Scholarship: "GraduationCap",
    "Vocational Training": "Wrench",
    "Government Scheme": "Landmark",
    "Skill Development": "BookOpen",
    "Financial Aid": "Wallet",
    "Women Empowerment": "Users",
    "Rural Development": "Sprout",
    "Digital Literacy": "Monitor",
  };

  res.json(
    Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      icon: iconMap[name] || "Star",
    }))
  );
});

// GET /opportunities/:id
router.get("/opportunities/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const opp = await db.query.opportunitiesTable.findFirst({
    where: eq(opportunitiesTable.id, id),
  });
  if (!opp) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const savedIds = await getSavedIds();
  res.json(formatOpp(opp, savedIds));
});

// POST /opportunities/:id/save
router.post("/opportunities/:id/save", async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await db.query.savedOpportunitiesTable.findFirst({
    where: eq(savedOpportunitiesTable.opportunityId, id),
  });
  if (!existing) {
    await db.insert(savedOpportunitiesTable).values({ opportunityId: id });
  }
  res.json({ saved: true });
});

// DELETE /opportunities/:id/save
router.delete("/opportunities/:id/save", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(savedOpportunitiesTable).where(eq(savedOpportunitiesTable.opportunityId, id));
  res.json({ saved: false });
});

export default router;
