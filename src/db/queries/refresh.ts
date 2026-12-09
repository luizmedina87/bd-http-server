import { db } from "../index.js";
import { NewRefreshToken, refreshTokens } from "../schema.js";
import { config } from "../../config.js";
import { eq } from "drizzle-orm";

export async function saveRefreshToken(userId: string, refreshToken: string) {
  const expiresAt = new Date(Date.now() + config.jwt.refreshDuration);

  const rows = await db
    .insert(refreshTokens)
    .values({
      token: refreshToken,
      userId: userId,
      expiresAt: expiresAt,
      revokedAt: null,
    } satisfies NewRefreshToken)
    .returning();

  return rows.length > 0;
}

export async function getRefreshTokenData(token: string) {
  const [result] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.token, token));
  return result;
}

export async function revokeToken(token: string) {
  const rows = await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.token, token))
    .returning();

  return rows.length > 0;
}
