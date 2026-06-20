import { Router, type IRouter } from "express";
import { db, commentsTable, messagesTable, actionsTable } from "@workspace/db";
import { GetStatsResponse } from "@workspace/api-zod";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats", async (req, res): Promise<void> => {
  const [commentsCount] = await db.select({ count: sql<number>`count(*)::int` }).from(commentsTable);
  const [messagesCount] = await db.select({ count: sql<number>`count(*)::int` }).from(messagesTable);
  const [actionsCount] = await db.select({ count: sql<number>`count(*)::int` }).from(actionsTable);

  const [pendingComments] = await db.select({ count: sql<number>`count(*)::int` }).from(commentsTable).where(sql`status = 'pending'`);
  const [pendingMessages] = await db.select({ count: sql<number>`count(*)::int` }).from(messagesTable).where(sql`status = 'pending'`);

  const intentRows = await db.select({
    intent: commentsTable.intent,
    count: sql<number>`count(*)::int`,
  }).from(commentsTable).groupBy(commentsTable.intent);

  const intentBreakdown = {
    engagement: 0,
    question: 0,
    buying: 0,
    negative: 0,
    viral: 0,
    unknown: 0,
  };
  for (const row of intentRows) {
    if (row.intent in intentBreakdown) {
      intentBreakdown[row.intent as keyof typeof intentBreakdown] = row.count;
    }
  }

  const totalComments = commentsCount.count;
  const [dmTriggeredCount] = await db.select({ count: sql<number>`count(*)::int` }).from(commentsTable).where(sql`dm_triggered = true`);
  const dmTriggerRate = totalComments > 0 ? dmTriggeredCount.count / totalComments : 0;

  const [handledCount] = await db.select({ count: sql<number>`count(*)::int` }).from(commentsTable).where(sql`status = 'handled'`);
  const conversionRate = totalComments > 0 ? handledCount.count / totalComments : 0;

  const hourlyRows = await db.select({
    hour: sql<string>`to_char(created_at, 'HH24:00')`,
    count: sql<number>`count(*)::int`,
  }).from(commentsTable).where(sql`created_at >= now() - interval '24 hours'`).groupBy(sql`to_char(created_at, 'HH24:00')`);

  const dmHourlyRows = await db.select({
    hour: sql<string>`to_char(created_at, 'HH24:00')`,
    count: sql<number>`count(*)::int`,
  }).from(messagesTable).where(sql`created_at >= now() - interval '24 hours'`).groupBy(sql`to_char(created_at, 'HH24:00')`);

  const hourMap: Record<string, { comments: number; messages: number }> = {};
  for (const row of hourlyRows) {
    if (!hourMap[row.hour]) hourMap[row.hour] = { comments: 0, messages: 0 };
    hourMap[row.hour].comments = row.count;
  }
  for (const row of dmHourlyRows) {
    if (!hourMap[row.hour]) hourMap[row.hour] = { comments: 0, messages: 0 };
    hourMap[row.hour].messages = row.count;
  }
  const todayActivity = Object.entries(hourMap).sort(([a], [b]) => a.localeCompare(b)).map(([hour, v]) => ({ hour, ...v }));

  const stats = {
    totalComments,
    totalMessages: messagesCount.count,
    totalActions: actionsCount.count,
    pendingComments: pendingComments.count,
    pendingMessages: pendingMessages.count,
    intentBreakdown,
    conversionRate,
    dmTriggerRate,
    todayActivity,
  };

  res.json(GetStatsResponse.parse(stats));
});

export default router;
