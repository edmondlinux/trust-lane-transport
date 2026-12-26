import { readTrackingInput } from "@/lib/tracking/numbers";
import { ApiError, route } from "@/server/http";
import { getTracking } from "@/server/tracking";

/** Several at once, in the form the tracking box sends: `?number=A,B`. */
export const GET = route(async (request) => {
  const { numbers, problem } = readTrackingInput(
    request.nextUrl.searchParams.getAll("number").join(","),
  );
  if (problem) throw new ApiError(400, "invalid", problem, { number: problem });
  const results = await Promise.all(numbers.map(getTracking));
  return Response.json({
    items: results.filter((tracking) => tracking !== null),
    notFound: numbers.filter((_number, index) => results[index] === null),
  });
});
