import { randomBytes } from "node:crypto";
import { hash, verify } from "argon2";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import type { Request } from "express";

import { BadRequestError, UserNotAuthenticatedError } from "./api/error.js";
import { createRefreshToken } from "./db/queries/refresh.js";
import { config } from "./config.js";

const TOKEN_ISSUER = "chirpy";

export async function hashPassword(password: string): Promise<string> {
  try {
    return await hash(password);
  } catch (err) {
    throw new Error(`Something went wrong: ${err}`);
  }
}

export async function checkPasswordHash(
  password: string,
  hash: string,
): Promise<boolean> {
  try {
    return await verify(hash, password);
  } catch (err) {
    throw new Error(`Something went wrong: ${err}`);
  }
}

type TokenPayload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export function makeJWT(
  userID: string,
  expiresIn: number,
  secret: string,
): string {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + expiresIn;
  const payload: TokenPayload = {
    iss: TOKEN_ISSUER,
    sub: userID,
    iat: issuedAt,
    exp: expiresAt,
  };
  const token = jwt.sign(payload, secret, { algorithm: "HS256" });

  return token;
}

export function validateJWT(tokenString: string, secret: string) {
  let decoded: TokenPayload;
  try {
    decoded = jwt.verify(tokenString, secret) as JwtPayload;
  } catch (e) {
    throw new UserNotAuthenticatedError("Invalid token");
  }

  if (decoded.iss !== TOKEN_ISSUER) {
    throw new UserNotAuthenticatedError("Invalid issuer");
  }

  if (!decoded.sub) {
    throw new UserNotAuthenticatedError("No user ID in token");
  }

  return decoded.sub;
}

export function extractBearerToken(authorization: string | undefined): string {
  if (!authorization) {
    throw new BadRequestError("Missing authorization token");
  }

  const trimmedAuth = authorization.trim();

  if (trimmedAuth.length === 0) {
    throw new BadRequestError("Missing authorization token");
  }

  const parsedAuth = trimmedAuth.split(" ");

  if (parsedAuth.length !== 2 || parsedAuth[0] !== "Bearer") {
    throw new BadRequestError("Invalid authorization request format");
  }

  return parsedAuth[1];
}

export function getBearerToken(req: Request): string {
  const authorization = req.get("Authorization");
  if (!authorization) {
    throw new BadRequestError("Missing authorization token");
  }
  return extractBearerToken(authorization);
}

export async function makeRefreshToken(userId: string) {
  const refreshToken = randomBytes(32).toString("hex");
  const expiresInSeconds = config.jwt.refreshDuration;
  return await createRefreshToken(userId, refreshToken, expiresInSeconds);
}
