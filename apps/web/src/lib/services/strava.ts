import { Data, Effect, Context, Layer, Schema } from "effect";
import { getRequestUrl } from "@tanstack/react-start/server";
import { StravaActivitySchema } from "./strava.schemas";

class StravaSubscriptionError extends Data.TaggedError("StravaSubscriptionError")<{
  cause: unknown;
}> {}

class StravaGetActivityError extends Data.TaggedError("StravaGetActivityError")<{
  cause: unknown;
}> {}

type StravaService = {
  readonly subscribe: (token: string) => Effect.Effect<{ id: number }, StravaSubscriptionError>;
  readonly getActivity: (
    token: string,
    activityId: number,
  ) => Effect.Effect<typeof StravaActivitySchema.Type, StravaGetActivityError>;
};

const SubscriptionSchema = Schema.Struct({
  id: Schema.Int,
});

export class Strava extends Context.Service<Strava, StravaService>()("Strava") {}

const subscribe = (token: string) =>
  Effect.tryPromise({
    try: async () => {
      const resp = await fetch("https://www.strava.com/api/v3/push_subscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          client_id: process.env.STRAVA_CLIENT_ID,
          client_secret: process.env.STRAVA_CLIENT_SECRET,
          callback_url: new URL("/api/strava/webhook", getRequestUrl().origin).href,
          verify_token: process.env.STRAVA_VERIFY_TOKEN,
        }),
      });
      return Schema.decodePromise(SubscriptionSchema)(await resp.json());
    },
    catch: (cause) => new StravaSubscriptionError({ cause }),
  });

const getActivity = (token: string, activityId: number) =>
  Effect.promise(() =>
    fetch(`https://www.strava.com/api/v3/athlete/activities/${activityId}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  ).pipe(
    Effect.flatMap((resp) => Effect.promise(() => resp.json())),
    Schema.decodeUnknownEffect(StravaActivitySchema),
    Effect.catchTag("SchemaError", (cause) => new StravaGetActivityError({ cause })),
  );

export const StravaLive = Layer.succeed(Strava, { subscribe, getActivity });
