import { v } from "convex/values";
import { mutation, query } from "../_generated/server";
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
