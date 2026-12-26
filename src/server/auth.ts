import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { sessionCookie, sessionMs } from "@/lib/session-cookie";
import { env } from "./env";
import { ApiError } from "./http";
import { Attempts, Sessions, Users } from "./models";

const maxAttempts = 10;
const attemptWindowMs = 15 * 60 * 1000;

const derive = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  length: number,
) => Promise<Buffer>;
const sha256 = (value: string) => createHash("sha256").update(value).digest();

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password.normalize(), salt, 64);
  return `${salt.toString("base64")}.${key.toString("base64")}`;
}

async function passwordMatches(password: string, stored: string) {
  const [salt, key] = stored.split(".").map((part) => Buffer.from(part, "base64"));
  return timingSafeEqual(await derive(password.normalize(), salt, key.length), key);
}

/** Checked when the email is unknown, so both cases take the same time. */
const nobody = hashPassword(randomBytes(16).toString("hex"));

export type Staff = { id: string; email: string; name: string };

export async function login(rawEmail: string, password: string): Promise<Staff> {
  const email = rawEmail.toLowerCase();
  const now = new Date();
  // MongoDB can take a minute to remove an expired record.
  await Attempts.deleteOne({ email, expiresAt: { $lte: now } });
  // Counted before the password check, so parallel guesses can't get around the limit.
  const attempts = await Attempts.findOneAndUpdate(
    { email },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date(now.getTime() + attemptWindowMs) },
    },
    { upsert: true, returnDocument: "after" },
  );
  if (attempts.count > maxAttempts) {
    throw new ApiError(429, "too_many_attempts", "Too many attempts. Try again in 15 minutes.");
  }

  const user = await Users.findOne({ email });
  const correct = await passwordMatches(password, user?.passwordHash ?? (await nobody));
  if (!user || !correct) {
    throw new ApiError(401, "wrong_login", "The email or password is not correct.");
  }

  await Attempts.deleteOne({ email });
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + sessionMs);
  await Sessions.create({
    tokenHash: sha256(token).toString("hex"),
    userId: user._id,
    expiresAt,
  });
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return { id: user.id, email: user.email, name: user.name };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) await Sessions.deleteOne({ tokenHash: sha256(token).toString("hex") });
  jar.delete(sessionCookie);
}

/** The signed-in staff member. Also usable in server components, after `connectDb()`. */
export async function currentStaff(): Promise<Staff | null> {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;
  const session = await Sessions.findOne({
    tokenHash: sha256(token).toString("hex"),
    expiresAt: { $gt: new Date() },
  });
  const user = session && (await Users.findById(session.userId));
  return user ? { id: user.id, email: user.email, name: user.name } : null;
}

export async function requireStaff() {
  const staff = await currentStaff();
  if (!staff) throw new ApiError(401, "login_required", "Log in to continue.");
  return staff;
}

/** Staff, or a GPS device with `Authorization: Bearer <TRACKER_API_KEY>`. Returns who it was. */
export async function requireStaffOrTracker(request: NextRequest) {
  const given = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (given && env.trackerKey && timingSafeEqual(sha256(given), sha256(env.trackerKey))) {
    return "gps-tracker";
  }
  return (await requireStaff()).email;
}
