import type { Request, Response } from "express";
import { config } from "../config.js";
import { UserForbiddenError } from "./error.js";
import { reset } from "../db/queries/users.js";

export async function handlerReset(_req: Request, res: Response) {
  const platform = config.api.platform;
  if (platform !== "dev") {
    console.log(platform);
    throw new UserForbiddenError("Reset is only allowed in dev environment.");
  }

  config.api.fileserverHits = 0;
  await reset();

  res.write("hits reset to 0");
  res.end();
}
