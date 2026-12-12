import mysql from "mysql2/promise";
import { demoOffers } from "../server/skillSwapDemo";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required to seed SkillSwap");

const connection = await mysql.createConnection(databaseUrl);
try {
  const [rows] = await connection.query("SELECT COUNT(*) AS count FROM skill_offers");
  const count = Number((rows as Array<{ count: number }>)[0]?.count ?? 0);
  if (count > 0) {
    console.log(`[SkillSwap] Seed skipped; ${count} offers already exist.`);
  } else {
    for (const offer of demoOffers) {
      await connection.execute(
        `INSERT INTO skill_offers
          (ownerId, ownerName, ownerInitials, ownerAccent, ownerRole, campus, title, description, category, wantsToLearn, availability, rating, sessionCount, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
        [0, offer.name, offer.initials, offer.accent, offer.role, offer.campus, offer.teaches[0], offer.description, offer.category, offer.wants.join(", "), offer.availability, Math.round(offer.rating * 100), offer.sessions],
      );
    }
    console.log(`[SkillSwap] Seeded ${demoOffers.length} demo offers.`);
  }
} finally {
  await connection.end();
}
