import { Router } from "express";
import { db } from "@workspace/db";
import { communityPostsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { CreateCommunityPostBody } from "@workspace/api-zod";

const router = Router();

function formatPost(p: typeof communityPostsTable.$inferSelect) {
  return {
    ...p,
    createdAt: p.createdAt.toISOString(),
  };
}

// GET /community/posts
router.get("/community/posts", async (req, res) => {
  const { category } = req.query as { category?: string };
  let posts = await db
    .select()
    .from(communityPostsTable)
    .orderBy(communityPostsTable.createdAt);

  if (category) posts = posts.filter((p) => p.category === category);

  res.json(posts.map(formatPost));
});

// POST /community/posts
router.post("/community/posts", async (req, res) => {
  const parsed = CreateCommunityPostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [post] = await db
    .insert(communityPostsTable)
    .values({
      title: parsed.data.title,
      content: parsed.data.content,
      authorName: parsed.data.authorName,
      category: parsed.data.category,
    })
    .returning();

  res.status(201).json(formatPost(post));
});

// GET /community/posts/:id
router.get("/community/posts/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const post = await db.query.communityPostsTable.findFirst({
    where: eq(communityPostsTable.id, id),
  });
  if (!post) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(formatPost(post));
});

// POST /community/posts/:id/reactions
router.post("/community/posts/:id/reactions", async (req, res) => {
  const id = parseInt(req.params.id);
  const [updated] = await db
    .update(communityPostsTable)
    .set({ reactions: sql`${communityPostsTable.reactions} + 1` })
    .where(eq(communityPostsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(formatPost(updated));
});

export default router;
