import { defineTable } from "convex/server";
import { ConvexError, v } from "convex/values";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { getUserId, matchWorkoutToActivity } from "./utils";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { getWeek } from "..";

const effortLevel = v.union(
  v.literal("recovery"),
  v.literal("easy"),
  v.literal("moderate"),
  v.literal("hard"),
);

const timeOfDay = v.union(
  v.literal("morning"),
  v.literal("lunch"),
  v.literal("afternoon"),
  v.literal("evening"),
);

const optionalWorkoutFields = {
  effort: effortLevel.optional(),
  paceSlowEndSecondsPerMile: v.number().optional(),
  paceFastEndSecondsPerMile: v.number().optional(),
};

export const timeBasedWorkoutBlock = defineTable({
  distanceMeters: v.number().optional(),
  timeSeconds: v.number(),
  ...optionalWorkoutFields,
});

export const distanceBasedWorkoutBlock = defineTable({
  distanceMeters: v.number(),
  timeSeconds: v.number().optional(),
  ...optionalWorkoutFields,
});

export const prescribedWorkout = defineTable({
  athleteId: v.string(),
  serializedDate: v.string(),
  timeOfDay: timeOfDay.optional(),
  totalDistanceMeters: v.number().optional(),
  totalTimeSeconds: v.number().optional(),
  workoutBlocks: v.array(v.union(v.id("timeBasedWorkoutBlock"), v.id("distanceBasedWorkoutBlock"))),
  notes: v.string(),
}).index("by_athlete_and_date", ["athleteId", "serializedDate"]);

export const create = mutation({
  args: {
    serializedDate: v.string(),
    timeOfDay: timeOfDay.optional(),
    totalDistanceMeters: v.number().optional(),
    totalTimeSeconds: v.number().optional(),
    notes: v.string().optional(),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    return ctx.db.insert("prescribedWorkout", {
      athleteId: userId,
      ...(args.timeOfDay ? { timeOfDay: args.timeOfDay } : {}),
      serializedDate: args.serializedDate,
      ...(args.totalDistanceMeters ? { totalDistanceMeters: args.totalDistanceMeters } : {}),
      ...(args.totalTimeSeconds ? { totalTimeSeconds: args.totalTimeSeconds } : {}),
      workoutBlocks: [],
      notes: args.notes ?? "",
    });
  },
});

export const get = query({
  args: { workoutId: v.id("prescribedWorkout") },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    const workout = await ctx.db.get(args.workoutId);
    if (!workout)
      throw new ConvexError({ message: `Failed to find workout with id ${args.workoutId}` });

    if (workout.athleteId !== userId)
      throw new ConvexError({ message: "You are not authorized to view this workout" });

    return workout;
  },
});

const getWorkoutsForDate = async (ctx: QueryCtx, serializedDate: string) => {
  const userId = await getUserId(ctx);
  const workouts = await ctx.db
    .query("prescribedWorkout")
    .withIndex("by_athlete_and_date", (q) =>
      q.eq("athleteId", userId).eq("serializedDate", serializedDate),
    )
    .collect();
  return Promise.all(
    workouts.map(async (workout) => ({
      ...workout,
      workoutBlocks: await Promise.all(workout.workoutBlocks.map((blockId) => ctx.db.get(blockId))),
    })),
  );
};

export const listForDate = query({
  args: { serializedDate: v.string() },
  handler: async (ctx, args) => getWorkoutsForDate(ctx, args.serializedDate),
});

export const listForWeek = query({
  args: { serializedDate: v.string() },
  handler: async (ctx, args) =>
    Promise.all(
      getWeek(args.serializedDate).map((serializedDate) => getWorkoutsForDate(ctx, serializedDate)),
    ),
});

export const findMatchingActivity = query({
  args: { workoutId: v.id("prescribedWorkout") },
  handler: async (ctx, args) => {
    const workout = await ctx.db.get(args.workoutId);
    if (!workout) throw new ConvexError({ message: `Workout with id ${args.workoutId} not found` });

    const activities: Doc<"activities">[] = await ctx.runQuery(api.strava.activities.listForDate, {
      serializedDate: workout.serializedDate,
    });

    return matchWorkoutToActivity({ workout, activities });
  },
});
