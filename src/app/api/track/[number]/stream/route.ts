import { ApiError, route } from "@/server/http";
import { findByTrackingNumber, treeEvents } from "@/server/shipments/service";
import { publicTracking } from "@/server/shipments/tree";

const checkEveryMs = 3000;
/** The browser reconnects by itself, so a long visit doesn't hold one request for ever. */
const closeAfterMs = 5 * 60 * 1000;

/**
 * Server-sent events. Sends the tracking once, then again after every change:
 * `new EventSource("/api/track/TLT-…/stream").addEventListener("tracking", …)`
 */
export const GET = route(
  async (request, { params }: RouteContext<"/api/track/[number]/stream">) => {
    const { number } = await params;
    let shipment = await findByTrackingNumber(number);
    const encoder = new TextEncoder();
    const end = AbortSignal.any([request.signal, AbortSignal.timeout(closeAfterMs)]);

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (text: string) => controller.enqueue(encoder.encode(text));
        const sendTracking = async () => {
          const tracking = publicTracking(shipment, await treeEvents(shipment._id, true));
          send(`event: tracking\ndata: ${JSON.stringify(tracking)}\n\n`);
        };
        try {
          await sendTracking();
          while (!end.aborted) {
            await new Promise<void>((resolve) => {
              const done = () => {
                clearTimeout(timer);
                end.removeEventListener("abort", done);
                resolve();
              };
              const timer = setTimeout(done, checkEveryMs);
              end.addEventListener("abort", done);
            });
            if (end.aborted) break;
            const latest = await findByTrackingNumber(number);
            if (latest.revision === shipment.revision) {
              // A comment line, so proxies don't close a quiet connection.
              send(": waiting\n\n");
            } else {
              shipment = latest;
              await sendTracking();
            }
          }
        } catch (error) {
          // Deleted, or the visitor left. Anything else is worth knowing about.
          if (!end.aborted && !(error instanceof ApiError)) console.error(error);
        }
        try {
          controller.close();
        } catch {
          // Already closed by the browser.
        }
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  },
);
