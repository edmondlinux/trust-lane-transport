import mongoose from "mongoose";
import { connection, type NextRequest } from "next/server";
import { z } from "zod";
import type { ApiError as ErrorBody } from "@/lib/shipments";
import { connectDb } from "./db";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const notFound = (what: string) =>
  new ApiError(404, "not_found", `${what} was not found.`);

/** Wraps a handler with the database connection and one error format. */
export function route<Context>(
  run: (request: NextRequest, context: Context) => Promise<Response>,
) {
  return async (request: NextRequest, context: Context) => {
    await connection();
    try {
      await connectDb();
      return await run(request, context);
    } catch (error) {
      return failure(error);
    }
  };
}

function failure(error: unknown) {
  if (error instanceof ApiError) {
    return problem(error.status, error.code, error.message, error.fields);
  }
  if (error instanceof z.ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) fields[issue.path.join(".") || "body"] ??= issue.message;
    return problem(400, "invalid", "Some fields need attention.", fields);
  }
  console.error(error);
  if (
    error instanceof mongoose.mongo.MongoServerSelectionError ||
    error instanceof mongoose.Error.MongooseServerSelectionError ||
    error instanceof mongoose.mongo.MongoNetworkError
  ) {
    return problem(503, "database_unavailable", "The database can't be reached.");
  }
  return problem(500, "internal", "Something went wrong on our side.");
}

function problem(status: number, code: string, message: string, fields?: Record<string, string>) {
  const body: ErrorBody = { error: { code, message, ...(fields && { fields }) } };
  return Response.json(body, { status });
}

export async function readJson<T>(request: NextRequest, schema: z.ZodType<T>) {
  // Another site can't send this content type without permission from the browser.
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new ApiError(415, "json_required", "Send the body as application/json.");
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "invalid_json", "The body is not valid JSON.");
  }
  return schema.parse(body);
}

export function readQuery<T>(request: NextRequest, schema: z.ZodType<T>) {
  return schema.parse(Object.fromEntries(request.nextUrl.searchParams));
}
