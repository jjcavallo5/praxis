import { Data, Effect, Context, Layer, Schema } from "effect";
import { StravaActivitySchema } from "./strava.schemas";

class StravaGetActivityError extends Data.TaggedError("StravaGetActivityError")<{
  cause: unknown;
}> {}

type StravaService = {
  readonly getActivity: (
    token: string,
    activityId: number,
  ) => Effect.Effect<typeof StravaActivitySchema.Type, StravaGetActivityError>;
};

export class Strava extends Context.Service<Strava, StravaService>()("Strava") {}

const getActivity = (token: string, activityId: number) =>
  Effect.promise(() =>
    fetch(`https://www.strava.com/api/v3/activities/${activityId}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  ).pipe(
    Effect.flatMap((resp) => Effect.promise(() => resp.json())),
    Effect.flatMap((body) => Schema.decodeUnknownEffect(StravaActivitySchema)(body)),
    Effect.catchTag("SchemaError", (cause) => new StravaGetActivityError({ cause })),
  );

export const StravaLive = Layer.succeed(Strava, { getActivity });
