import { describe, it, expect, beforeAll } from "vitest";
import {
  checkPasswordHash,
  hashPassword,
  makeJWT,
  validateJWT,
  extractBearerToken,
} from "./auth.js";

describe("Password Hashing", () => {
  const password1 = "correctPassword123!";
  const password2 = "anotherPassword456!";
  let hash1: string;
  let hash2: string;

  beforeAll(async () => {
    hash1 = await hashPassword(password1);
    hash2 = await hashPassword(password2);
  });

  it("should return true for the correct password", async () => {
    const result1 = await checkPasswordHash(password1, hash1);
    const result2 = await checkPasswordHash(password2, hash2);
    expect(result1 && result2).toBe(true);
  });

  it("should return false for the incorrect password", async () => {
    const result1 = await checkPasswordHash(password1, hash2);
    const result2 = await checkPasswordHash(password2, hash1);
    expect(result1 || result2).toBe(false);
  });
});

describe("JWT", () => {
  const userID = "fake@fake.com";
  const testSecret =
    "02de8cf10d0ebc503f8b978f6851cf1d81acdf4cbe5436869cb812b162a2b16c";
  const wrongSecret =
    "e5844eb107aecfa3da6edaaf65cdad6d663b3ce2d88e9fd8a5f784058e9f9116";
  const expiresIn = 1;

  it("should accept valid tokens", async () => {
    const token = makeJWT(userID, expiresIn, testSecret);
    const validated = validateJWT(token, testSecret);
    expect(validated).toBe(userID);
  });

  it("should reject invalid tokens and secrets", async () => {
    const tokenTrue = makeJWT(userID, expiresIn, testSecret);
    const corruptedToken = `a${tokenTrue.slice(1)}`;
    expect(() => validateJWT(corruptedToken, testSecret)).toThrow();
    expect(() => validateJWT(tokenTrue, wrongSecret)).toThrow();
  });

  it("should reject expired tokens", async () => {
    const token = makeJWT(userID, expiresIn, testSecret);
    await new Promise((resolve) => setTimeout(resolve, (expiresIn + 1) * 1000));
    expect(() => validateJWT(token, testSecret)).toThrow();
  });
});

describe("Bearer token extraction", () => {
  it("should reject undefined arguments", () => {
    const authorization = undefined;
    const undefinedCall = () => extractBearerToken(authorization);
    expect(undefinedCall).toThrow();
  });

  it("should reject blank arguments", () => {
    const authorization = "";
    const blackCall = () => extractBearerToken(authorization);
    expect(blackCall).toThrow();
  });

  it("should contain the token", () => {
    const authorization = "  Bearer TOKEN_STRING  ";
    const token = extractBearerToken(authorization);
    expect(token).toBe("TOKEN_STRING");
  });
});
