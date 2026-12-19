import { defineTable } from "convex/server";
import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const stravaConnections = defineTable({
  clerkUserId: v.string(),
  stravaAthleteId: v.string(),
  stravaWebhookId: v.number(),
});

export const register = mutation({
  args: { clerkUserId: v.string(), stravaAthleteId: v.string(), stravaWebhookId: v.number() },
  handler: (ctx, args) => ctx.db.insert("stravaConnections", args),
});
