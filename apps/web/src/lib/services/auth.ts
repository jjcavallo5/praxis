import { Context, Layer, Effect, Data, Predicate } from "effect";
import { createClerkClient } from "@clerk/backend";
import { ConvexDatabase, ConvexDatabaseLive, QueryError } from "./db";
import { api } from "@praxis/api";
import { StravaLive } from "./strava";

class StravaTokenError extends Data.TaggedError("StravaTokenError")<{}> {}

type AuthService = {
  readonly getStravaToken: (
    stravaAthleteId: number,
  ) => Effect.Effect<{ stravaToken: string; clerkUserId: string }, QueryError | StravaTokenError>;
};

export class Auth extends Context.Service<Auth, AuthService>()("Auth") {}

const getClerkId = (stravaAthleteId: number) =>
  Effect.gen(function* () {
    const db = yield* ConvexDatabase;
    return yield* db.query(api.strava.athletes.get, {
      stravaAthleteId: stravaAthleteId.toString(),
      verifyToken: process.env.STRAVA_VERIFY_TOKEN!,
    });
  });

const getStravaOauthToken = (userId: string) =>
  Effect.tryPromise({
    try: () =>
      createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY }).users.getUserOauthAccessToken(
        userId,
        "custom_strava",
      ),
    catch: () => new StravaTokenError(),
  }).pipe(
    Effect.map((resp) => resp.data[0]?.token),
    Effect.filterOrFail(Predicate.isNotUndefined, () => new StravaTokenError()),
  );

const getStravaToken = (stravaAthleteId: number) =>
  Effect.gen(function* () {
    const connection = yield* getClerkId(stravaAthleteId);
    const stravaToken = yield* getStravaOauthToken(connection.clerkUserId);
    return { stravaToken, clerkUserId: connection.clerkUserId };
  }).pipe(Effect.provide(StravaLive), Effect.provide(ConvexDatabaseLive));

export const AuthLive = Layer.succeed(Auth, { getStravaToken });
