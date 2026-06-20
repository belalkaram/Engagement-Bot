import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const accountTable = pgTable("account", {
  id: serial("id").primaryKey(),
  accountName: text("account_name").notNull().default(""),
  niche: text("niche").notNull().default(""),
  tone: text("tone").notNull().default("friendly"),
  language: text("language").notNull().default("Arabic"),
  businessInfo: text("business_info").notNull().default(""),
  faqData: text("faq_data").notNull().default(""),
  conversionGoal: text("conversion_goal").notNull().default("engagement"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAccountSchema = createInsertSchema(accountTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type Account = typeof accountTable.$inferSelect;
