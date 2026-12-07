import type { Request, Response } from "express";
import { BadRequestError } from "./error.js";

import { respondWithError, respondWithJSON } from "./json.js";
import { createUser, retrieveUser } from "../db/queries/users.js";
import { checkPasswordHash, hashPassword, makeJWT } from "./auth.js";
import { config } from "../config.js";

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
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
  });
}

export async function handlerLogin(req: Request, res: Response) {
  type parameters = {
    email: string;
    password: string;
    expiresInSeconds?: number;
  };

  const params: parameters = req.body;
  const { email, password } = params;

  if (!email || !password) {
    throw new BadRequestError("Invalid JSON body: missing required fields.");
  }

  const user = await retrieveUser(email);

  if (!user) {
    respondWithError(res, 404, `User ${email} not found`);
  }

  const passwordCheck = await checkPasswordHash(password, user.hashedPassword);

  if (passwordCheck) {
    const defaultExpiration = 3600;
    let expiresIn = params?.expiresInSeconds;

    if (!expiresIn || expiresIn > defaultExpiration) {
      expiresIn = defaultExpiration;
    }

    const jwt = makeJWT(user.id, expiresIn, config.jwt.secret);

    respondWithJSON(res, 200, {
      id: user.id,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      email: user.email,
      token: jwt,
    });
  } else {
    respondWithError(res, 401, "Invalid password");
  }
}
