import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify<string, Buffer, number, Buffer>(scrypt);
const LENGTH = 64;

/** Compared when there is no such admin, so that the time does not tell. */
const NOBODY = `${"0".repeat(32)}:${"0".repeat(LENGTH * 2)}`;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt, LENGTH)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string = NOBODY): Promise<boolean> {
  const [salt, hash] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  return timingSafeEqual(await derive(password, salt, LENGTH), hash);
}
