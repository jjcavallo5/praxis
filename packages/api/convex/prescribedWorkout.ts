import { defineTable } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getUserId } from "./utils";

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
  dateUtc: v.number(),
  timeOfDay: timeOfDay.optional(),
  totalDistanceMeters: v.number().optional(),
  totalTimeSeconds: v.number().optional(),
  workoutBlocks: v.array(v.union(v.id("timeBasedWorkoutBlock"), v.id("distanceBasedWorkoutBlock"))),
}).index("by_athlete_and_date", ["athleteId", "dateUtc"]);

export const createDefault = mutation({
  args: { dateUtc: v.number() },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    return ctx.db.insert("prescribedWorkout", {
      athleteId: userId,
      timeOfDay: "morning",
      dateUtc: args.dateUtc,
      totalDistanceMeters: 0,
      workoutBlocks: [],
    });
  },
});

export const listForDate = query({
  args: { dateUtc: v.number() },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    const workouts = await ctx.db
      .query("prescribedWorkout")
      .withIndex("by_athlete_and_date", (q) =>
        q.eq("athleteId", userId).eq("dateUtc", args.dateUtc),
      )
      .collect();

    return Promise.all(
      workouts.map(async (workout) => ({
        ...workout,
        workoutBlocks: await Promise.all(
          workout.workoutBlocks.map((blockId) => ctx.db.get(blockId)),
        ),
      })),
    );
  },
});
