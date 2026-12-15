import { randomBytes } from "node:crypto";
import { hash, verify } from "argon2";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import type { Request } from "express";

import { BadRequestError, UserNotAuthenticatedError } from "./api/error.js";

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

type AuthorizationType = "Bearer" | "ApiKey";

export function extractAuthorization(
  authorization: string | undefined,
  authType: AuthorizationType,
): string {
  if (!authorization) {
    throw new BadRequestError("Missing authorization token");
  }

  const trimmedAuth = authorization.trim();

  if (trimmedAuth.length === 0) {
    throw new BadRequestError("Missing authorization token");
  }

  const parsedAuth = trimmedAuth.split(" ");

  if (parsedAuth.length < 2 || parsedAuth[0] !== authType) {
    throw new BadRequestError("Invalid authorization request format");
  }

  return parsedAuth[1];
}

function getAuthorization(req: Request, authType: AuthorizationType): string {
  const authorization = req.get("Authorization");
  if (!authorization) {
    throw new UserNotAuthenticatedError("malformed authorization");
  }
  return extractAuthorization(authorization, authType);
}

export async function makeRefreshToken() {
  return randomBytes(32).toString("hex");
}

export function getBearerToken(req: Request) {
  return getAuthorization(req, "Bearer");
}

export function getApiKey(req: Request) {
  return getAuthorization(req, "ApiKey");
}