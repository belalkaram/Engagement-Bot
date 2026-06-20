import { pgTable, serial, text, timestamp, real, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const actionsTable = pgTable("actions", {
  id: serial("id").primaryKey(),
  actionType: text("action_type").notNull(),
  commentId: integer("comment_id"),
  messageId: integer("message_id"),
  userId: text("user_id").notNull(),
  username: text("username").notNull(),
  publicReply: text("public_reply"),
  sendDm: boolean("send_dm").notNull().default(false),
  dmMessage: text("dm_message"),
  intent: text("intent").notNull(),
  confidence: real("confidence").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertActionSchema = createInsertSchema(actionsTable).omit({ id: true, createdAt: true });
export type InsertAction = z.infer<typeof insertActionSchema>;
export type AgentAction = typeof actionsTable.$inferSelect;
