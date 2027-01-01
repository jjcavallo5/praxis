import { v, ConvexError } from "convex/values";
import { action, mutation, query } from "../_generated/server";
import { getStravaAccessToken } from "./utils";
import { z } from "zod";
import { defineTable } from "convex/server";
import { getUserId, groupByDay, serverVerification } from "../utils";
import { deserializeDate } from "../..";

const SPORT_TYPES = [
  "AlpineSki",
  "BackcountrySki",
  "Badminton",
  "Basketball",
  "Canoeing",
  "Cricket",
  "Crossfit",
  "Dance",
  "EBikeRide",
  "Elliptical",
  "EMountainBikeRide",
  "Golf",
  "GravelRide",
  "Handcycle",
  "HighIntensityIntervalTraining",
  "Hike",
  "IceSkate",
  "InlineSkate",
  "Kayaking",
  "Kitesurf",
  "MountainBikeRide",
  "NordicSki",
  "Padel",
  "PhysicalTherapy",
  "Pickleball",
  "Pilates",
  "Racquetball",
  "Ride",
  "RockClimbing",
  "RollerSki",
  "Rowing",
  "Run",
  "Sail",
  "Skateboard",
  "Snowboard",
  "Snowshoe",
  "Soccer",
  "Squash",
  "StairStepper",
  "StandUpPaddling",
  "Surfing",
  "Swim",
  "TableTennis",
  "Tennis",
  "TrailRun",
  "Velomobile",
  "VirtualRide",
  "VirtualRow",
  "VirtualRun",
  "Volleyball",
  "Walk",
  "WeightTraining",
  "Wheelchair",
  "Windsurf",
  "Workout",
  "Yoga",
] as const;

const SportTypeSchema = z.enum(SPORT_TYPES);

const ActivitySchema = z.object({
  id: z.number(),
  external_id: z.string().optional(),
  upload_id: z.number().optional(),
  athlete: z.object({
    id: z.number(),
  }),
  name: z.string(),
  distance: z.number(),
  moving_time: z.number(),
  elapsed_time: z.number(),
  total_elevation_gain: z.number(),
  elev_high: z.number().optional(),
  elev_low: z.number().optional(),
  sport_type: SportTypeSchema,
  start_date: z.coerce.date().transform((date) => date.getTime()),
  start_date_local: z.coerce.date().transform((date) => date.getTime()),
  timezone: z.string(),
  map: z
    .object({
      id: z.string(),
      polyline: z.string().optional(),
      summary_polyline: z.string().optional(),
    })
    .optional(),
  tags: z.array(z.string()).optional(),
  manual: z.boolean(),
  average_speed: z.number(),
  max_speed: z.number(),
  kilojoules: z.number().optional(),
  average_watts: z.number().optional(),
  max_watts: z.number().optional(),
  weighted_average_watts: z.number().optional(),
  average_heartrate: z.number().optional(),
  max_heartrate: z.number().optional(),
  average_cadence: z.number().optional(),
  suffer_score: z.number().optional(),
});

export const list = action({
  args: { before_s: v.number(), after_s: v.number(), page: v.number() },
  handler: async (ctx, args) => {
    const token = await getStravaAccessToken(ctx);

    const resp = await fetch(
      `https://www.strava.com/api/v3/athlete/activities?before=${args.before_s}&after=${args.after_s}&page=${args.page}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );

    if (!resp.ok) {
      const error = await resp.text();
      throw new ConvexError({ message: `[STRAVA]: Failed to list activities: ${error}` });
    }

    const body = await resp.json();
    return z.array(ActivitySchema).parse(body);
  },
});

export const SportTypesEnum = v.union(...SPORT_TYPES.map((st) => v.literal(st)));

const activityModel = {
  athleteId: v.string(),
  stravaAthleteId: v.number(),
  stravaActivityId: v.number(),
  sportType: SportTypesEnum,
  name: v.string(),
  manual: v.boolean(),
  distanceMeters: v.number(),
  movingTimeS: v.number(),
  elapsedTimeS: v.number(),
  startDate: v.number(),
  averageSpeedMPS: v.number(),
  maxSpeedMPS: v.number(),
  averageHeartRate: v.number().optional(),
  maxHeartRate: v.number().optional(),
  sufferScore: v.number().optional(),
  averageCadence: v.number().optional(),
  averageWatts: v.number().optional(),
  weightedAverageWatts: v.number().optional(),
  maxWatts: v.number().optional(),
};

export const activities = defineTable(activityModel)
  .index("by_activity_id", ["stravaActivityId"])
  .index("by_athlete_and_date", ["athleteId", "startDate"]);

export const upsert = mutation({
  args: { ...activityModel, verifyToken: v.string() },
  handler: async (ctx, args) => {
    const { verifyToken, ...fields } = args;
    serverVerification(verifyToken);

    const existing = await ctx.db
      .query("activities")
      .withIndex("by_activity_id", (q) => q.eq("stravaActivityId", args.stravaActivityId))
      .unique();
    if (!existing) {
      return ctx.db.insert("activities", fields);
    } else {
      return ctx.db.patch(existing._id, fields);
    }
  },
});

export const deleteActivity = mutation({
  args: { stravaActivityId: v.number(), verifyToken: v.string() },
  handler: async (ctx, args) => {
    const { verifyToken } = args;
    serverVerification(verifyToken);

    const existing = await ctx.db
      .query("activities")
      .withIndex("by_activity_id", (q) => q.eq("stravaActivityId", args.stravaActivityId))
      .unique();
    if (!existing) return;
    return ctx.db.delete(existing._id);
  },
});

export const listForWeek = query({
  args: { serializedDate: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);

    const start = new Date(deserializeDate(args.serializedDate));
    const diff = start.getDay() === 0 ? -6 : 1 - start.getDay();
    start.setDate(start.getDate() + diff);
    start.setHours(0, 0, 0, 0);
    const monday = start.getTime();

    const end = new Date(deserializeDate(args.serializedDate));
    const ediff = end.getDay() === 0 ? 0 : 7 - end.getDay();
    end.setDate(end.getDate() + ediff);
    end.setHours(23, 59, 59, 999);
    const sunday = end.getTime();

    const activities = await ctx.db
      .query("activities")
      .withIndex("by_athlete_and_date", (q) => q.eq("athleteId", userId))
      .filter((q) => q.gte(q.field("startDate"), monday))
      .filter((q) => q.lte(q.field("startDate"), sunday))
      .collect();

    return groupByDay(activities.map((a) => ({ ...a, dateMs: a.startDate })));
  },
});

export const listForDate = query({
  args: { serializedDate: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);

    const date = deserializeDate(args.serializedDate);
    const start = date.setHours(0, 0, 0, 0);
    const end = date.setHours(23, 59, 59, 999);

    return ctx.db
      .query("activities")
      .withIndex("by_athlete_and_date", (q) => q.eq("athleteId", userId))
      .filter((q) => q.gte(q.field("startDate"), start))
      .filter((q) => q.lte(q.field("startDate"), end))
      .collect();
  },
});
