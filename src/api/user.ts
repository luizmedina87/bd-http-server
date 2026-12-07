import { BadRequestError } from "./error.js";
import type { Request, Response } from "express";

import { respondWithJSON } from "./json.js";
import { createUser } from "../db/queries/users.js";
import { hashPassword } from "../auth.js";
import type { NewUser } from "../db/schema.js";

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
