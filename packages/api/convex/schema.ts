import { defineSchema } from "convex/server";
import {
  timeBasedWorkoutBlock,
  distanceBasedWorkoutBlock,
  prescribedWorkout,
} from "./prescribedWorkout";
import { activities } from "./strava/activities";
import { stravaConnections } from "./strava/athletes";

export default defineSchema({
  timeBasedWorkoutBlock,
  distanceBasedWorkoutBlock,
  prescribedWorkout,
  activities,
  stravaConnections,
});
