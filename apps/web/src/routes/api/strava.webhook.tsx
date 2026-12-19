import { createFileRoute } from "@tanstack/react-router";
import { Data, Effect } from "effect";

class MalformedRequest extends Data.TaggedError("MalformedRequest")<{}> {}

const parseRequest = (req: Request) =>
  Effect.gen(function* () {
    const params = new URL(req.url).searchParams;
    const recievedToken = params.get("hub.verify_token");
    const challenge = params.get("hub.challenge");
    const mode = params.get("hub.mode");
    return { recievedToken, challenge, mode };
  });

const verifyRequest = (params: ReturnType<typeof parseRequest>) =>
  Effect.gen(function* () {
    const { recievedToken, challenge, mode } = yield* params;
    if (!recievedToken || !challenge || !mode) return yield* new MalformedRequest();
    if (recievedToken !== process.env.STRAVA_VERIFY_TOKEN) return yield* new MalformedRequest();
    return challenge;
  });

const createResponse = (challenge: ReturnType<typeof verifyRequest>) =>
  challenge.pipe(Effect.map((val) => Response.json({ "hub.challenge": val })));

const getHandler = ({ request }: { request: Request }) =>
  parseRequest(request).pipe(
    verifyRequest,
    createResponse,
    Effect.catchTag("MalformedRequest", () =>
      Effect.succeed(Response.json({ message: "Malformed Request" }, { status: 400 })),
    ),
    Effect.runPromise,
  );

export const Route = createFileRoute("/api/strava/webhook")({
  server: {
    handlers: {
      GET: getHandler,
    },
  },
});
