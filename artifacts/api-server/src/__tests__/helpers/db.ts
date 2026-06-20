import { db, accountTable, commentsTable, messagesTable, actionsTable } from "@workspace/db";

export async function truncateAll() {
  await db.delete(actionsTable);
  await db.delete(messagesTable);
  await db.delete(commentsTable);
  await db.delete(accountTable);
}

export async function seedAccount() {
  const [row] = await db.insert(accountTable).values({
    accountName: "Test Account",
    niche: "Test Niche",
    tone: "friendly",
    language: "Arabic",
    businessInfo: "Test business info",
    faqData: "Test FAQ",
    conversionGoal: "sales",
  }).returning();
  return row;
}

export async function seedComment(overrides: Partial<{
  videoId: string;
  userId: string;
  username: string;
  text: string;
  intent: string;
  confidence: number;
  status: string;
  dmTriggered: boolean;
}> = {}) {
  const [row] = await db.insert(commentsTable).values({
    videoId: overrides.videoId ?? "vid_test",
    userId: overrides.userId ?? "user_test",
    username: overrides.username ?? "testuser",
    text: overrides.text ?? "تعليق تجريبي",
    intent: overrides.intent ?? "engagement",
    confidence: overrides.confidence ?? 0.8,
    status: overrides.status ?? "pending",
    dmTriggered: overrides.dmTriggered ?? false,
  }).returning();
  return row;
}

export async function seedMessage(overrides: Partial<{
  userId: string;
  username: string;
  text: string;
  intent: string;
  confidence: number;
  status: string;
}> = {}) {
  const [row] = await db.insert(messagesTable).values({
    userId: overrides.userId ?? "user_test",
    username: overrides.username ?? "testuser",
    text: overrides.text ?? "رسالة تجريبية",
    intent: overrides.intent ?? "question",
    confidence: overrides.confidence ?? 0.8,
    status: overrides.status ?? "pending",
  }).returning();
  return row;
}

export { db };
