import { chirps, NewChirp } from "../schema.js";
import { db } from "../index.js";
import { asc, desc, eq } from "drizzle-orm";

export async function createChirp(chirp: NewChirp) {
  const [result] = await db
    .insert(chirps)
    .values(chirp)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function retrieveAllChirps(authorId: string, sort: string) {
  let orderFn = asc;
  if (sort === "desc") {
    orderFn = desc;
  }

  if (!authorId) {
    return await db.select().from(chirps).orderBy(orderFn(chirps.createdAt));
  }

  return await db
    .select()
    .from(chirps)
    .where(eq(chirps.userId, authorId))
    .orderBy(orderFn(chirps.createdAt));
}

export async function retrieveChirps(id: string) {
  const [result] = await db.select().from(chirps).where(eq(chirps.id, id));
  return result;
}

export async function deleteChirp(id: string) {
  const deleted = await db.delete(chirps).where(eq(chirps.id, id)).returning();
  return deleted.length > 0;
}
