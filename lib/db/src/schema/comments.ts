import { pgTable, serial, text, timestamp, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const commentsTable = pgTable("comments", {
  id: serial("id").primaryKey(),
  videoId: text("video_id").notNull(),
  userId: text("user_id").notNull(),
  username: text("username").notNull(),
  text: text("text").notNull(),
  intent: text("intent").notNull().default("unknown"),
  confidence: real("confidence").notNull().default(0),
  status: text("status").notNull().default("pending"),
  publicReply: text("public_reply"),
  dmTriggered: boolean("dm_triggered").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCommentSchema = createInsertSchema(commentsTable).omit({ id: true, createdAt: true, intent: true, confidence: true, status: true, publicReply: true, dmTriggered: true });
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof commentsTable.$inferSelect;
