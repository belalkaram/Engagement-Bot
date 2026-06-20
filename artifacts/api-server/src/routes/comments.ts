import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, commentsTable, actionsTable } from "@workspace/db";
import {
  ListCommentsQueryParams,
  CreateCommentBody,
  GetCommentParams,
  GenerateCommentReplyParams,
  MarkCommentHandledParams,
  ListCommentsResponse,
  GetCommentResponse,
  GenerateCommentReplyResponse,
  MarkCommentHandledResponse,
} from "@workspace/api-zod";
import { classifyCommentIntent, generateCommentAction } from "../lib/intentEngine";

const router: IRouter = Router();

router.get("/comments", async (req, res): Promise<void> => {
  const parsed = ListCommentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  let query = db.select().from(commentsTable).$dynamic();
  if (parsed.data.intent) {
    query = query.where(eq(commentsTable.intent, parsed.data.intent));
  } else if (parsed.data.status) {
    query = query.where(eq(commentsTable.status, parsed.data.status));
  }
  const rows = await query.orderBy(commentsTable.createdAt);
  res.json(ListCommentsResponse.parse(rows));
});

router.post("/comments", async (req, res): Promise<void> => {
  const parsed = CreateCommentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { intent, confidence } = classifyCommentIntent(parsed.data.text);
  const [comment] = await db.insert(commentsTable).values({
    ...parsed.data,
    intent,
    confidence,
    status: "pending",
    dmTriggered: intent === "buying" || intent === "negative",
  }).returning();
  res.status(201).json(GetCommentResponse.parse(comment));
});

router.get("/comments/:id", async (req, res): Promise<void> => {
  const params = GetCommentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [comment] = await db.select().from(commentsTable).where(eq(commentsTable.id, params.data.id));
  if (!comment) {
    res.status(404).json({ error: "Comment not found" });
    return;
  }
  res.json(GetCommentResponse.parse(comment));
});

router.post("/comments/:id/generate", async (req, res): Promise<void> => {
  const params = GenerateCommentReplyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [comment] = await db.select().from(commentsTable).where(eq(commentsTable.id, params.data.id));
  if (!comment) {
    res.status(404).json({ error: "Comment not found" });
    return;
  }
  const actionData = generateCommentAction(comment);
  const [action] = await db.insert(actionsTable).values(actionData).returning();
  await db.update(commentsTable)
    .set({ publicReply: actionData.publicReply, dmTriggered: actionData.sendDm })
    .where(eq(commentsTable.id, params.data.id));
  res.json(GenerateCommentReplyResponse.parse(action));
});

router.post("/comments/:id/handle", async (req, res): Promise<void> => {
  const params = MarkCommentHandledParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [comment] = await db.update(commentsTable)
    .set({ status: "handled" })
    .where(eq(commentsTable.id, params.data.id))
    .returning();
  if (!comment) {
    res.status(404).json({ error: "Comment not found" });
    return;
  }
  res.json(MarkCommentHandledResponse.parse(comment));
});

export default router;
