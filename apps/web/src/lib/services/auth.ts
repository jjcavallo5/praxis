import { Context, Layer, Effect, Data, Predicate } from "effect";
import { createClerkClient } from "@clerk/backend";

class StravaTokenError extends Data.TaggedError("StravaTokenError")<{}> {}

type AuthService = {
  readonly getStravaToken: (userId: string) => Effect.Effect<string, StravaTokenError>;
};

export class Auth extends Context.Service<Auth, AuthService>()("Auth") {}

const getStravaToken = (userId: string) =>
  Effect.promise(() =>
    createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY }).users.getUserOauthAccessToken(
      userId,
      "custom_strava",
    ),
  ).pipe(
    Effect.map((resp) => resp.data[0]?.token),
    Effect.filterOrFail(Predicate.isNotUndefined, () => new StravaTokenError()),
  );

export const AuthLive = Layer.succeed(Auth, { getStravaToken });
