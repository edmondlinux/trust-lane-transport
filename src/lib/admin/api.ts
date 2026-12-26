import type { ApiError } from "@/lib/shipments";

/** The API said no. `fields` tells which inputs are wrong, by their names. */
export class ApiProblem extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Calls our own API as the person who is logged in. */
export async function api<T = unknown>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiProblem("The server can’t be reached. Check your connection, then try again.", 0);
  }
  const answer = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const error = (answer as ApiError | null)?.error;
    const message = error?.message ?? "Something went wrong on our side. Try again.";
    throw new ApiProblem(message, response.status, error?.fields);
  }
  return answer as T;
}
