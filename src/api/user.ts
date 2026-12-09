import { BadRequestError } from "./error.js";
import type { Request, Response } from "express";

import { respondWithError, respondWithJSON } from "./json.js";
import { createUser, updateUser } from "../db/queries/users.js";
import { getBearerToken, hashPassword, validateJWT } from "../auth.js";
import type { NewUser } from "../db/schema.js";
import { config } from "../config.js";

export type UserResponse = Omit<NewUser, "hashedPassword">;

export async function handlerCreateUser(req: Request, res: Response) {
  type parameters = {
    email: string;
    password: string;
  };
  const params: parameters = req.body;
  const { email, password } = params;

  if (!email || !password) {
    throw new BadRequestError("Invalid JSON body: missing required fields.");
  }

  const hashedPassword = await hashPassword(password);
  const user = await createUser({ email, hashedPassword });

  if (!user) {
    throw new Error("Could not create user");
  }

  respondWithJSON(res, 201, {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  } satisfies UserResponse);
}

export async function handlerUpdateUser(req: Request, res: Response) {
  type parameters = {
    password: string;
    email: string;
  };

  const params: parameters = req.body;
  const jwt = getBearerToken(req);

  const userId = validateJWT(jwt, config.jwt.secret);

  if (!params.email || !params.password) {
    throw new BadRequestError(
      "Invalid JSON body: missing email and/or password",
    );
  }

  const hashedPassword = await hashPassword(params.password);

  const user = await updateUser(userId, params.email, hashedPassword);
  if (!user) {
    respondWithError(res, 404, "Could not update user");
    return;
  }

  respondWithJSON(res, 200, {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  } satisfies UserResponse);
}
