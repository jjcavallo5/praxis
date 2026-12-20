import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import {
  timeBasedWorkoutBlock,
  distanceBasedWorkoutBlock,
  prescribedWorkout,
} from "./prescribedWorkout";
import { activities } from "./strava/activities";
import { stravaConnections } from "./strava/athletes";

export default defineSchema({
  users: defineTable({
    subject: v.string(),
  }).index("by_subject", ["subject"]),
  timeBasedWorkoutBlock,
  distanceBasedWorkoutBlock,
  prescribedWorkout,
  activities,
  stravaConnections,
});
