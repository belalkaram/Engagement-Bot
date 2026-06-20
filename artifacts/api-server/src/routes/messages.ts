import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, messagesTable, actionsTable } from "@workspace/db";
import {
  ListMessagesQueryParams,
  CreateMessageBody,
  GetMessageParams,
  GenerateDmReplyParams,
  ListMessagesResponse,
  GetMessageResponse,
  GenerateDmReplyResponse,
} from "@workspace/api-zod";
import { classifyDmIntent, generateDmAction } from "../lib/intentEngine";

const router: IRouter = Router();

router.get("/messages", async (req, res): Promise<void> => {
  const parsed = ListMessagesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  let query = db.select().from(messagesTable).$dynamic();
  if (parsed.data.status) {
    query = query.where(eq(messagesTable.status, parsed.data.status));
  }
  const rows = await query.orderBy(messagesTable.createdAt);
  res.json(ListMessagesResponse.parse(rows));
});

router.post("/messages", async (req, res): Promise<void> => {
  const parsed = CreateMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { intent, confidence } = classifyDmIntent(parsed.data.text);
  const [message] = await db.insert(messagesTable).values({
    ...parsed.data,
    intent,
    confidence,
    status: "pending",
  }).returning();
  res.status(201).json(GetMessageResponse.parse(message));
});

router.get("/messages/:id", async (req, res): Promise<void> => {
  const params = GetMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [message] = await db.select().from(messagesTable).where(eq(messagesTable.id, params.data.id));
  if (!message) {
    res.status(404).json({ error: "Message not found" });
    return;
  }
  res.json(GetMessageResponse.parse(message));
});

router.post("/messages/:id/reply", async (req, res): Promise<void> => {
  const params = GenerateDmReplyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [message] = await db.select().from(messagesTable).where(eq(messagesTable.id, params.data.id));
  if (!message) {
    res.status(404).json({ error: "Message not found" });
    return;
  }
  const actionData = generateDmAction(message);
  const [action] = await db.insert(actionsTable).values(actionData).returning();
  await db.update(messagesTable)
    .set({ replyText: actionData.dmMessage, status: "replied" })
    .where(eq(messagesTable.id, params.data.id));
  res.json(GenerateDmReplyResponse.parse(action));
});

export default router;
