/** Creates a staff account from ADMIN_EMAIL and ADMIN_PASSWORD, or changes its password. */
import mongoose from "mongoose";
import { hashPassword } from "@/server/auth";
import { connectDb } from "@/server/db";
import { Attempts, Sessions, Users } from "@/server/models";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 12 characters.");
  }
  await connectDb();
  const user = await Users.findOneAndUpdate(
    { email },
    {
      $set: { passwordHash: await hashPassword(password) },
      $setOnInsert: { name: process.env.ADMIN_NAME?.trim() || "Admin" },
    },
    { upsert: true, returnDocument: "after" },
  );
  // An old password must not leave anyone logged in.
  await Sessions.deleteMany({ userId: user._id });
  await Attempts.deleteOne({ email });
  console.log(`${email} can now log in.`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
