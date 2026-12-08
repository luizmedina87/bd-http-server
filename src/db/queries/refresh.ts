import { db } from "../index.js";
import { NewRefreshToken, refreshTokens } from "../schema.js";

export async function createRefreshToken(
  userId: string,
  refreshToken: string,
  expiresInSeconds: number,
) {
  const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
  const [result] = await db
    .insert(refreshTokens)
    .values({
      token: refreshToken,
      userId: userId,
      expiresAt: expiresAt,
    } satisfies NewRefreshToken)
    .onConflictDoNothing()
    .returning();

  return result;
}
