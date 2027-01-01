import type { GenericQueryCtx, GenericMutationCtx } from "convex/server";
import type { DataModel, Doc } from "./_generated/dataModel";
import { ConvexError } from "convex/values";

export const getUserId = async (
  ctx: GenericMutationCtx<DataModel> | GenericQueryCtx<DataModel>,
) => {
  const user = await ctx.auth.getUserIdentity();
  if (user === null) {
    throw new ConvexError({ message: "Failed to authenticate" });
  }
  return user.subject;
};

export const serverVerification = (verifyToken: string) => {
  if (verifyToken !== process.env.STRAVA_VERIFY_TOKEN)
    throw new ConvexError({ message: "Unauthorized" });
};

export const groupByDay = <T extends { dateMs: number }>(objects: T[]) =>
  Array.from(
    Map.groupBy(objects, (item) => new Date(item.dateMs).toISOString().slice(0, 10)).values(),
  );

const _differenceCalculation = (workout: Doc<"prescribedWorkout">, activity: Doc<"activities">) => {
  if (workout.totalDistanceMeters) {
    return (workout.totalDistanceMeters - activity.distanceMeters) / workout.totalDistanceMeters;
  } else if (workout.totalTimeSeconds) {
    return (workout.totalTimeSeconds - activity.movingTimeS) / workout.totalTimeSeconds;
  } else {
    return 1;
  }
};

export const matchWorkoutToActivity = ({
  workout,
  activities,
}: {
  workout: Doc<"prescribedWorkout">;
  activities: Doc<"activities">[];
}) => {
  return activities.sort(
    (a, b) => _differenceCalculation(workout, a) - _differenceCalculation(workout, b),
  )[0];
};
