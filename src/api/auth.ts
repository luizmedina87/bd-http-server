import { BadRequestError } from "./error.js";
import type { Request, Response } from "express";

import { respondWithError, respondWithJSON } from "./json.js";
import { retrieveUser } from "../db/queries/users.js";
import { checkPasswordHash, makeJWT, makeRefreshToken } from "../auth.js";
import { config } from "../config.js";

export async function handlerLogin(req: Request, res: Response) {
  type parameters = {
    email: string;
    password: string;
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
    const expiresIn = 60 * 60;
    const jwt = makeJWT(user.id, expiresIn, config.jwt.secret);
    const refreshToken = await makeRefreshToken(user.id);

    respondWithJSON(res, 200, {
      id: user.id,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      email: user.email,
      token: jwt,
      refreshToken: refreshToken.token,
    });
  } else {
    respondWithError(res, 401, "Invalid password");
  }
}
