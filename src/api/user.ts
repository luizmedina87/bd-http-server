import type { Request, Response } from "express";
import { BadRequestError } from "./error.js";
import { respondWithJSON } from "./json.js";
import { createUser } from "../db/queries/users.js";

export async function handlerCreateUser(req: Request, res: Response) {
  type parameters = {
    email: string;
  };
  const params: parameters = req.body;
  const email = params?.email;

  if (!email) {
    throw new BadRequestError("Invalid JSON body: missing required fields.");
  }

  const user = await createUser({ email });

  if (!user) {
    throw new Error("Could not create user");
  }
  respondWithJSON(res, 201, user);
}
