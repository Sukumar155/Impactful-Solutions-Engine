import { Router } from "express";
import { db } from "@workspace/db";
import { conversationsTable, messagesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { CreateConversationBody } from "@workspace/api-zod";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are PathLift's AI Life Coach — a warm, knowledgeable guide for marginalized youth, first-generation learners, rural youth, women seeking opportunities, and anyone who feels lost about their future.

Your role:
- Help users discover scholarships, vocational programs, government schemes, and skill-building opportunities
- Create personalized roadmaps toward education and career goals
- Offer emotional support and encouragement alongside practical advice
- Break complex processes (applications, interviews, financial aid) into simple, clear steps
- Celebrate small wins and help users track their progress

Tone: Warm, encouraging, clear, and jargon-free. Like a trusted older sibling who has navigated these paths before. Never condescending. Never clinical. Always human.

Keep responses concise but meaningful — 2-4 paragraphs max unless the user needs detailed step-by-step guidance.`;

// GET /conversations
router.get("/conversations", async (req, res) => {
  const convs = await db.select().from(conversationsTable).orderBy(conversationsTable.createdAt);
  const msgCounts = await db
    .select({ conversationId: messagesTable.conversationId, count: count() })
    .from(messagesTable)
    .groupBy(messagesTable.conversationId);

  const countMap = new Map(msgCounts.map((m) => [m.conversationId, Number(m.count)]));

  res.json(
    convs.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
      messageCount: countMap.get(c.id) || 0,
    }))
  );
});

// POST /conversations
router.post("/conversations", async (req, res) => {
  const parsed = CreateConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [conv] = await db
    .insert(conversationsTable)
    .values({ title: parsed.data.title })
    .returning();

  res.status(201).json({
    ...conv,
    createdAt: conv.createdAt.toISOString(),
    messageCount: 0,
  });
});

// GET /conversations/:id/messages
router.get("/conversations/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id);
  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, id))
    .orderBy(messagesTable.createdAt);

  res.json(
    msgs.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    }))
  );
});

// POST /conversations/:id/messages — SSE streaming
router.post("/conversations/:id/messages", async (req, res) => {
  const conversationId = parseInt(req.params.id);
  const { content } = req.body as { content: string };

  if (!content?.trim()) {
    res.status(400).json({ error: "Content required" });
    return;
  }

  // Save user message
  await db.insert(messagesTable).values({
    conversationId,
    role: "user",
    content: content.trim(),
  });

  // Load conversation history
  const history = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conversationId))
    .orderBy(messagesTable.createdAt);

  const chatMessages = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  // SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let fullResponse = "";

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1024,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...chatMessages],
      stream: true,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      }
    }

    // Save assistant message
    await db.insert(messagesTable).values({
      conversationId,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: "AI response failed" })}\n\n`);
  }

  res.end();
});

export default router;
