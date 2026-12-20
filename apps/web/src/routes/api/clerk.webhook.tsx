import { createFileRoute } from "@tanstack/react-router";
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

const parseWebhookData = (eventEffect: ReturnType<typeof verifyRequest>) =>
  Effect.gen(function* () {
    const event = yield* eventEffect;
    if (event.type !== "user.created" && event.type !== "user.updated")
      return yield* new UnsupportedEventError({ event: event.type });

    const stravaAthleteId = event.data.external_accounts.find(
      (acct) => acct.provider === "custom_strava",
    )?.provider_user_id;
    if (!stravaAthleteId) return yield* new NoStravaIdError();

    return { stravaAthleteId, clerkUserId: event.data.id };
  });

const register = (parsedData: ReturnType<typeof parseWebhookData>) =>
  Effect.gen(function* () {
    const db = yield* ConvexDatabase;
    const args = yield* parsedData;
    yield* db.mutation(api.strava.athletes.register, {
      ...args,
      verifyToken: process.env.STRAVA_VERIFY_TOKEN!,
    });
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
