import { BadRequestError, UserNotAuthenticatedError } from "./error.js";
import type { Request, Response } from "express";

import { respondWithJSON } from "./json.js";
import { retrieveUser } from "../db/queries/users.js";
import { checkPasswordHash, makeJWT, makeRefreshToken } from "../auth.js";
import { config } from "../config.js";
import { saveRefreshToken } from "../db/queries/refresh.js";
import { UserResponse } from "./user.js";

type LoginResponse = UserResponse & {
  token: string;
  refreshToken: string;
};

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
    throw new UserNotAuthenticatedError("incorrect email or password");
  }

  const passwordMatch = await checkPasswordHash(password, user.hashedPassword);

  if (!passwordMatch) {
    throw new UserNotAuthenticatedError("incorrect email or password");
  }

  const accessToken = makeJWT(
    user.id,
    config.jwt.defaultDuration,
    config.jwt.secret,
  );
  const refreshToken = await makeRefreshToken();

  const saved = await saveRefreshToken(user.id, refreshToken);
  if (!saved) {
    throw new UserNotAuthenticatedError("could not save refresh token");
  }

  respondWithJSON(res, 200, {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
    token: accessToken,
    refreshToken: refreshToken,
  } satisfies LoginResponse);
}
