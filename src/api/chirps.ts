import type { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError } from "./error.js";

import { createChirp, retrieveChirps } from "../db/queries/chirps.js";

export async function handlerCreateChirp(req: Request, res: Response) {
  type parameters = {
    body: string;
    userId: string;
  };

  const params: parameters = req.body;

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

  const chirp = await createChirp({
    body: cleanedBodyText,
    userId: params.userId,
  });

  respondWithJSON(res, 201, chirp);
}

export async function handlerRetrieveChirps(req: Request, res: Response) {
  const chirps = await retrieveChirps();

  respondWithJSON(res, 200, chirps);
}
