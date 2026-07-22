import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const opportunitiesTable = pgTable("opportunities", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  eligibility: text("eligibility").notNull(),
  deadline: text("deadline"),
  provider: text("provider").notNull(),
  applicationUrl: text("application_url"),
  tags: text("tags").array().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const savedOpportunitiesTable = pgTable("saved_opportunities", {
  id: serial("id").primaryKey(),
  opportunityId: serial("opportunity_id").references(() => opportunitiesTable.id),
  savedAt: timestamp("saved_at").notNull().defaultNow(),
});

export const insertOpportunitySchema = createInsertSchema(opportunitiesTable).omit({ id: true, createdAt: true });
export type InsertOpportunity = z.infer<typeof insertOpportunitySchema>;
export type Opportunity = typeof opportunitiesTable.$inferSelect;
export type SavedOpportunity = typeof savedOpportunitiesTable.$inferSelect;
