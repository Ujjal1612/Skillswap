import { and, desc, eq, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  InsertSkillOffer,
  InsertUser,
  creditTransactions,
  exchangeSessions,
  skillOffers,
  users,
} from "../drizzle/schema";
import { demoOffers, type DemoOffer } from "./skillSwapDemo";
import { ENV } from "./_core/env";

// The managed database closes a connection after about 340 seconds without
// traffic, and TCP keep-alive does not prevent it. Keep this pool when changing
// the file: it closes idle connections first, so a request after a quiet period
// does not pick up a connection the server already dropped.
const IDLE_TIMEOUT_MS = 240_000;
const CONNECTION_LOST_CODES = new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE"]);

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}

function isReadStatement(query: unknown): boolean {
  const sql = typeof query === "string" ? query : (query as { sql?: unknown } | null)?.sql;
  return typeof sql === "string" && /^\s*(select|show)\b/i.test(sql);
}

function createDb(uri: string) {
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS,
  });

  for (const method of ["query", "execute"] as const) {
    const run = pool[method].bind(pool) as (...args: unknown[]) => Promise<unknown>;
    const runWithRetry = async (...args: unknown[]) => {
      try {
        return await run(...args);
      } catch (error) {
        if (!isReadStatement(args[0]) || !isConnectionLost(error)) throw error;
        return run(...args);
      }
    };
    Object.assign(pool, { [method]: runWithRetry });
  }

  return drizzle(pool);
}

let _db: ReturnType<typeof createDb> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = createDb(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId && ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

function rowToOffer(row: typeof skillOffers.$inferSelect): DemoOffer {
  return {
    id: row.id,
    name: row.ownerName,
    initials: row.ownerInitials,
    accent: row.ownerAccent,
    role: row.ownerRole,
    campus: row.campus,
    teaches: [row.title],
    wants: row.wantsToLearn ? row.wantsToLearn.split(",").map((item) => item.trim()).filter(Boolean) : [],
    rating: row.rating / 100,
    sessions: row.sessionCount,
    availability: row.availability,
    match: 82,
    description: row.description,
    category: row.category,
  };
}

export async function listSkillOffers(): Promise<DemoOffer[]> {
  const db = await getDb();
  if (!db) return demoOffers;
  try {
    const rows = await db.select().from(skillOffers).where(eq(skillOffers.status, "active")).orderBy(desc(skillOffers.createdAt));
    return rows.length ? rows.map(rowToOffer) : demoOffers;
  } catch (error) {
    console.warn("[SkillSwap] Catalog fallback:", String(error));
    return demoOffers;
  }
}

export async function getSkillOffer(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(skillOffers).where(eq(skillOffers.id, id)).limit(1);
  return rows[0];
}

export async function createSkillOffer(input: Omit<InsertSkillOffer, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(skillOffers).values(input);
  return true;
}

export async function listSkillOffersForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(skillOffers).where(eq(skillOffers.ownerId, userId)).orderBy(desc(skillOffers.createdAt));
}

export async function createExchange(input: {
  offerId: number;
  learnerId: number;
  teacherId: number;
  mode?: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(exchangeSessions).values({
    offerId: input.offerId,
    learnerId: input.learnerId,
    teacherId: input.teacherId,
    status: "proposed",
    mode: input.mode ?? "To be decided",
    notes: input.notes ?? null,
    credits: 1,
  });
  return true;
}

export async function listSessionsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(exchangeSessions).where(or(eq(exchangeSessions.learnerId, userId), eq(exchangeSessions.teacherId, userId))).orderBy(desc(exchangeSessions.createdAt));
}

export async function listCreditTransactions(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(creditTransactions).where(eq(creditTransactions.userId, userId)).orderBy(desc(creditTransactions.createdAt));
}

export async function getAdminOverview() {
  const db = await getDb();
  if (!db) return { users: [], offers: [], sessions: [], credits: [] };
  const [userRows, offerRows, sessionRows, creditRows] = await Promise.all([
    db.select().from(users).orderBy(desc(users.lastSignedIn)).limit(100),
    db.select().from(skillOffers).orderBy(desc(skillOffers.createdAt)).limit(100),
    db.select().from(exchangeSessions).orderBy(desc(exchangeSessions.createdAt)).limit(100),
    db.select().from(creditTransactions).orderBy(desc(creditTransactions.createdAt)).limit(100),
  ]);
  return { users: userRows, offers: offerRows, sessions: sessionRows, credits: creditRows };
}

export async function setUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
  return true;
}

export async function setOfferStatus(offerId: number, status: "active" | "paused") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(skillOffers).set({ status }).where(eq(skillOffers.id, offerId));
  return true;
}

export async function setSessionStatus(sessionId: number, status: "proposed" | "confirmed" | "completed" | "cancelled") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(exchangeSessions).set({ status }).where(eq(exchangeSessions.id, sessionId));
  return true;
}
