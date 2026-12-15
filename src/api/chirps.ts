import type { Request, Response } from "express";
import { respondWithError, respondWithJSON } from "./json.js";
import { BadRequestError, NotFoundError, UserForbiddenError } from "./error.js";

import {
  createChirp,
  retrieveChirps,
  retrieveAllChirps,
  deleteChirp,
} from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";

export async function handlerCreateChirp(req: Request, res: Response) {
  type parameters = {
    body: string;
  };

  const params: parameters = req.body;
  const jwt = getBearerToken(req);

  const maxChirpLenght = 140;
  if (params.body.length > maxChirpLenght) {
    throw new BadRequestError(
      `Chirp is too long. Max length is ${maxChirpLenght}`,
    );
  }

  const cleanedBodyText = params.body.replace(
    /\b(?:kerfuffle|sharbert|fornax)\b/gi,
    "****",
  );

  const userId = validateJWT(jwt, config.jwt.secret);

  const chirp = await createChirp({
    body: cleanedBodyText,
    userId,
  });

  respondWithJSON(res, 201, chirp);
}

export async function handlerRetrieveAllChirps(req: Request, res: Response) {
  let authorId = "";
  const authorIdQuery = req.query.authorId;
  if (typeof authorIdQuery === "string") {
    authorId = authorIdQuery;
  }

  let sort = "";
  const sortQuery = req.query.sort;
  if (typeof sortQuery === "string") {
    sort = sortQuery;
  }
  
  const chirps = await retrieveAllChirps(authorId, sort);
  respondWithJSON(res, 200, chirps);
}

export async function handlerRetrieveChirps(req: Request, res: Response) {
  const chirpId = req.params.chirpId;

  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }

  const chirps = await retrieveChirps(chirpId);

  if (!chirps) {
    respondWithError(res, 404, `Chirp with chirpId: ${chirpId} not found`);
  }
  respondWithJSON(res, 200, chirps);
}

export async function handlerDeleteChirp(req: Request, res: Response) {
  const chirpId = req.params.chirpId;
  const jwt = getBearerToken(req);
  const userId = validateJWT(jwt, config.jwt.secret);

  if (typeof chirpId !== "string") {
    throw new BadRequestError("invalid chirp id");
  }

  const chirp = await retrieveChirps(chirpId);
  if (!chirp) {
    throw new NotFoundError("chirp not found");
  }

  if (chirp.userId !== userId) {
    throw new UserForbiddenError("forbidden operation");
  }

  const isDeleted = await deleteChirp(chirpId);
  if (!isDeleted) {
    throw new Error("something went wrong on our end");
  }

  res.sendStatus(204);
}
