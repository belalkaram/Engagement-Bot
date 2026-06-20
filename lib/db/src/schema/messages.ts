import { pgTable, serial, text, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const messagesTable = pgTable("messages", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  username: text("username").notNull(),
  text: text("text").notNull(),
  intent: text("intent").notNull().default("unknown"),
  confidence: real("confidence").notNull().default(0),
  status: text("status").notNull().default("pending"),
  replyText: text("reply_text"),
  fromCommentId: integer("from_comment_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMessageSchema = createInsertSchema(messagesTable).omit({ id: true, createdAt: true, intent: true, confidence: true, status: true, replyText: true });
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type DirectMessage = typeof messagesTable.$inferSelect;
