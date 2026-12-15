import type { Request, Response } from "express";
import { upgradeUserToChirpyRed } from "../db/queries/users.js";
import { getApiKey } from "../auth.js";
import { config } from "../config.js";

export async function handlerUpgradeUser(req: Request, res: Response) {
  type parameters = {
    event: "user.upgraded";
    data: {
      userId: string;
    };
  };

  const params: parameters = req.body;

  if (!params?.event) {
    res.sendStatus(400);
    return;
  }

  if (params.event !== "user.upgraded") {
    res.sendStatus(204);
    return;
  }

  if (!params?.data?.userId) {
    res.sendStatus(400);
    return;
  }

  if (getApiKey(req) !== config.api.polkaKey) {
    res.sendStatus(401);
    return;
  }

  const user = await upgradeUserToChirpyRed(params.data.userId);
  if (!user) {
    res.sendStatus(404);
  }
  res.sendStatus(204);
}
