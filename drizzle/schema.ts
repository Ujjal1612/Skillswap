import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing the Manus OAuth flow.
 * Owners are represented by role="admin"; the configured OWNER_OPEN_ID is
 * promoted automatically during authentication.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/** Skill offers are intentionally self-describing so the public catalog works even before a student signs in. */
export const skillOffers = mysqlTable("skill_offers", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  ownerName: varchar("ownerName", { length: 120 }).notNull(),
  ownerInitials: varchar("ownerInitials", { length: 8 }).notNull(),
  ownerAccent: varchar("ownerAccent", { length: 24 }).default("violet").notNull(),
  ownerRole: varchar("ownerRole", { length: 160 }).notNull(),
  campus: varchar("campus", { length: 160 }).default("Northbridge University").notNull(),
  title: varchar("title", { length: 120 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 40 }).default("Other").notNull(),
  wantsToLearn: varchar("wantsToLearn", { length: 160 }).default("").notNull(),
  availability: varchar("availability", { length: 120 }).default("Flexible").notNull(),
  rating: int("rating").default(500).notNull(),
  sessionCount: int("sessionCount").default(0).notNull(),
  status: mysqlEnum("status", ["active", "paused"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const exchangeSessions = mysqlTable("exchange_sessions", {
  id: int("id").autoincrement().primaryKey(),
  offerId: int("offerId").notNull(),
  learnerId: int("learnerId").notNull(),
  teacherId: int("teacherId").notNull(),
  status: mysqlEnum("status", ["proposed", "confirmed", "completed", "cancelled"]).default("proposed").notNull(),
  scheduledAt: timestamp("scheduledAt"),
  mode: varchar("mode", { length: 120 }).default("To be decided").notNull(),
  notes: text("notes"),
  credits: int("credits").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const creditTransactions = mysqlTable("credit_transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sessionId: int("sessionId"),
  amount: int("amount").notNull(),
  reason: varchar("reason", { length: 160 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type SkillOffer = typeof skillOffers.$inferSelect;
export type InsertSkillOffer = typeof skillOffers.$inferInsert;
export type ExchangeSession = typeof exchangeSessions.$inferSelect;
export type InsertExchangeSession = typeof exchangeSessions.$inferInsert;
export type CreditTransaction = typeof creditTransactions.$inferSelect;
export type InsertCreditTransaction = typeof creditTransactions.$inferInsert;
