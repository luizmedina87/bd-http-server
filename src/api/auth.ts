import { hash, verify } from "argon2";

export async function hashPassword(password: string): Promise<string> {
  try {
    return await hash(password);
  } catch (err) {
    throw new Error(`Something went wrong: ${err}`);
  }
}

export async function checkPasswordHash(
  password: string,
  hash: string,
): Promise<boolean> {
  try {
    return await verify(hash, password);
  } catch (err) {
    throw new Error(`Something went wrong: ${err}`);
  }
}
