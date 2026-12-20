import { Auth, AuthLive } from "@/lib/services/auth";
import { ConvexDatabase, ConvexDatabaseLive } from "@/lib/services/db";
import { Strava, StravaLive } from "@/lib/services/strava";
import type { StravaActivitySchema } from "@/lib/services/strava.schemas";
import { api } from "@praxis/api";
import { createFileRoute } from "@tanstack/react-router";
import type { FunctionArgs } from "convex/server";
import { Data, Effect, Schema } from "effect";

class MalformedRequest extends Data.TaggedError("MalformedRequest")<{}> {}

const WebhookRequestSchema = Schema.Struct({
  object_type: Schema.Literals(["activity", "athlete"]),
  object_id: Schema.Int,
  aspect_type: Schema.Literals(["create", "update", "delete"]),
  owner_id: Schema.Int,
  event_time: Schema.Int,
});

const parsePostRequest = (req: Request) =>
  Effect.promise(() => req.json()).pipe(
    Effect.flatMap((body) => Schema.decodeUnknownEffect(WebhookRequestSchema)(body)),
  );

const stravaRequestToActivity = (
  activity: typeof StravaActivitySchema.Type,
  clerkUserId: string,
): FunctionArgs<typeof api.strava.activities.create> => ({
  athleteId: clerkUserId,
  stravaAthleteId: activity.athlete.id,
  stravaActivityId: activity.id,
  sportType: activity.sport_type,
  name: activity.name,
  manual: activity.manual,
  distanceMeters: activity.distance,
  movingTimeS: activity.moving_time,
  elapsedTimeS: activity.elapsed_time,
  startDate: activity.start_date.getTime(),
  averageSpeedMPS: activity.average_speed,
  maxSpeedMPS: activity.max_speed,
  averageHeartRate: activity.average_heartrate,
  maxHeartRate: activity.max_heartrate,
  sufferScore: activity.suffer_score,
  averageCadence: activity.average_cadence,
  averageWatts: activity.average_watts,
  weightedAverageWatts: activity.weighted_average_watts,
  maxWatts: activity.max_watts,
});

const createActivityHandler = (
  stravaToken: string,
  stravaActivityId: number,
  clerkUserId: string,
) =>
  Effect.gen(function* () {
    const strava = yield* Strava;
    const activity = yield* strava.getActivity(stravaToken, stravaActivityId);
    const db = yield* ConvexDatabase;
    yield* db.mutation(
      api.strava.activities.create,
      stravaRequestToActivity(activity, clerkUserId),
    );
    yield* Effect.logInfo(
      "Activity created",
      `Strava ID: ${activity.athlete.id}`,
      `Athlete ID: ${clerkUserId}`,
    );
  });

const updateActivityHandler = (
  stravaToken: string,
  stravaActivityId: number,
  clerkUserId: string,
) =>
  Effect.gen(function* () {
    const strava = yield* Strava;
    const activity = yield* strava.getActivity(stravaToken, stravaActivityId);
    const db = yield* ConvexDatabase;
    yield* db.mutation(
      api.strava.activities.upsert,
      stravaRequestToActivity(activity, clerkUserId),
    );
    yield* Effect.logInfo(
      "Activity updated",
      `Strava ID: ${activity.athlete.id}`,
      `Athlete ID: ${clerkUserId}`,
    );
  });

const deleteActivityHandler = (stravaActivityId: number, clerkUserId: string) =>
  Effect.gen(function* () {
    const db = yield* ConvexDatabase;
    yield* db.mutation(api.strava.activities.deleteActivity, { stravaActivityId });
    yield* Effect.logInfo(
      "Activity deleted",
      `Strava ID: ${stravaActivityId}`,
      `Athlete ID: ${clerkUserId}`,
    );
  });

const postHandler = (data: ReturnType<typeof parsePostRequest>) =>
  Effect.gen(function* () {
    const { owner_id, object_id, object_type, aspect_type } = yield* data;
    if (object_type === "athlete") return Response.json({ success: true });

    const auth = yield* Auth;
    const { stravaToken, clerkUserId } = yield* auth.getStravaToken(owner_id);

    switch (aspect_type) {
      case "create":
        yield* createActivityHandler(stravaToken, object_id, clerkUserId);
        break;
      case "update":
        yield* updateActivityHandler(stravaToken, object_id, clerkUserId);
        break;
      case "delete":
        yield* deleteActivityHandler(object_id, clerkUserId);
        break;
    }

    return Response.json({ success: true });
  });

const logAndReturn = (message: string) =>
  Effect.gen(function* () {
    yield* Effect.logError(message);
    return Response.json({ success: false });
  });

const program = ({ request }: { request: Request }) =>
  parsePostRequest(request).pipe(
    postHandler,
    Effect.provide(StravaLive),
    Effect.provide(ConvexDatabaseLive),
    Effect.provide(AuthLive),
    Effect.catchTags({
      SchemaError: () => logAndReturn("Request Shape Invalid"),
      StravaGetActivityError: () => logAndReturn("Failed to get strava activity"),
      StravaTokenError: () => logAndReturn("Failed to fetch strava token"),
      QueryError: () => logAndReturn("Database failure"),
      MutationError: () => logAndReturn("Database failure"),
    }),
    Effect.runPromise,
  );

const parseGetRequest = (req: Request) =>
  Effect.gen(function* () {
    const params = new URL(req.url).searchParams;
    const recievedToken = params.get("hub.verify_token");
    const challenge = params.get("hub.challenge");
    const mode = params.get("hub.mode");
    if (!recievedToken || !challenge || !mode) return yield* new MalformedRequest();
    if (recievedToken !== process.env.STRAVA_VERIFY_TOKEN) return yield* new MalformedRequest();
    return Response.json({ "hub.challenge": challenge });
  });

const getHandler = ({ request }: { request: Request }) =>
  parseGetRequest(request).pipe(
    Effect.catchTag("MalformedRequest", () =>
      Effect.succeed(Response.json({ message: "Malformed Request" }, { status: 400 })),
    ),
    Effect.runPromise,
  );

export const Route = createFileRoute("/api/strava/webhook")({
  server: {
    handlers: {
      GET: getHandler,
      POST: program,
    },
  },
});
