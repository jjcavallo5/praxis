import { Data, Effect, Context, Layer, Schema } from "effect";
import { getRequestUrl } from "@tanstack/react-start/server";

class StravaSubscriptionError extends Data.TaggedError("StravaSubscriptionError")<{
  cause: unknown;
}> {}

type StravaService = {
  readonly subscribe: (token: string) => Effect.Effect<{ id: number }, StravaSubscriptionError>;
};

const SubscriptionSchema = Schema.Struct({
  id: Schema.Int,
});

export class Strava extends Context.Service<Strava, StravaService>()("Strava") {}

export const StravaLive = Layer.succeed(Strava, {
  subscribe: (token) =>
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
    }),
});
