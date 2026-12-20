import { defineTable } from "convex/server";
import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const stravaConnections = defineTable({
  clerkUserId: v.string(),
  stravaAthleteId: v.string(),
}).index("by_strava_id", ["stravaAthleteId"]);

export const register = mutation({
  args: { clerkUserId: v.string(), stravaAthleteId: v.string(), verifyToken: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("stravaConnections")
      .withIndex("by_strava_id", (q) => q.eq("stravaAthleteId", args.stravaAthleteId))
      .unique();

    if (existing) return;

    return ctx.db.insert("stravaConnections", args);
  },
});

export const get = query({
  args: { stravaAthleteId: v.string(), verifyToken: v.string() },
  handler: async (ctx, args) => {
    const connection = await ctx.db
      .query("stravaConnections")
      .withIndex("by_strava_id", (q) => q.eq("stravaAthleteId", args.stravaAthleteId))
      .unique();

    if (!connection)
      throw new ConvexError({
        message: `Strava account with id ${args.stravaAthleteId} not found`,
      });

    return connection;
  },
});
