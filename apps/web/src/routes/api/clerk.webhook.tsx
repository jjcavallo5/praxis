import { createFileRoute } from "@tanstack/react-router";
import type { WebhookEvent } from "@clerk/backend/webhooks";
import { verifyWebhook } from "@clerk/backend/webhooks";
import { api } from "@praxis/api";
import { Effect, Data } from "effect";
import { ConvexDatabase, ConvexDatabaseLive } from "@/lib/services/db";

class WebhookVerificationError extends Data.TaggedError("WebhookVerificationError")<{
  cause: unknown;
}> {}

class UnsupportedEventError extends Data.TaggedError("UnsupportedEventError")<{ event: string }> {}

class NoStravaIdError extends Data.TaggedError("NoStravaIdError")<{}> {}

const verifyRequest = (request: Request) =>
  Effect.tryPromise({
    try: () => verifyWebhook(request),
    catch: (cause) => new WebhookVerificationError({ cause }),
  });

const parseWebhookData = (eventEffect: Effect.Effect<WebhookEvent, WebhookVerificationError>) =>
  Effect.gen(function* () {
    const event = yield* eventEffect;
    if (event.type !== "user.created")
      return yield* new UnsupportedEventError({ event: event.type });
    const stravaAthleteId = event.data.external_accounts[0]?.provider_user_id;
    const clerkUserId = event.data.id;
    if (!stravaAthleteId) return yield* new NoStravaIdError();
    return { stravaAthleteId, clerkUserId };
  });

const register = (
  parsedData: Effect.Effect<
    { stravaAthleteId: string; clerkUserId: string },
    WebhookVerificationError | UnsupportedEventError | NoStravaIdError
  >,
) =>
  Effect.gen(function* () {
    const { stravaAthleteId, clerkUserId } = yield* parsedData;
    const db = yield* ConvexDatabase;
    yield* db.mutation(api.strava.athletes.register, { stravaAthleteId, clerkUserId });
    return Response.json({ success: true });
  });

const logErrorAndMap = (message: string) =>
  Effect.gen(function* () {
    yield* Effect.logError(message);
    return Response.json({ success: false });
  });

const handler = ({ request }: { request: Request }) =>
  verifyRequest(request).pipe(
    parseWebhookData,
    register,
    Effect.catchTags({
      WebhookVerificationError: () => Effect.succeed(new Response("Bad Request", { status: 400 })),
      UnsupportedEventError: () => logErrorAndMap("Unsupported event"),
      NoStravaIdError: () => logErrorAndMap("No strava id"),
      MutationError: () => logErrorAndMap("Failed to write to database"),
    }),
    Effect.provide(ConvexDatabaseLive),
    Effect.runPromise,
  );

export const Route = createFileRoute("/api/clerk/webhook")({
  server: {
    handlers: {
      POST: handler,
    },
  },
});
