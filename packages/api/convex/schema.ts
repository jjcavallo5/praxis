import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import {
  timeBasedWorkoutBlock,
  distanceBasedWorkoutBlock,
  prescribedWorkout,
} from "./prescribedWorkout";

export default defineSchema({
  users: defineTable({
    subject: v.string(),
  }).index("by_subject", ["subject"]),
  timeBasedWorkoutBlock,
  distanceBasedWorkoutBlock,
  prescribedWorkout,
});
