import { db } from "../index.js";
import { NewRefreshToken, refreshTokens } from "../schema.js";
import { config } from "../../config.js";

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
