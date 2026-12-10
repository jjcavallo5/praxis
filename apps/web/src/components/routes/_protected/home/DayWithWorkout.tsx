import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "@praxis/api";
import type { PropsWithChildren } from "react";
import { metersToMiles, secondsToHMS, toTitleCase } from "@/lib/utils";

type DayWithWorkoutProps = {
  dateUtc: number;
};

export const DayWithWorkoutSkeleton = ({
  dateUtc,
  children,
}: PropsWithChildren<DayWithWorkoutProps>) => (
  <div key={dateUtc} className="flex flex-col items-center px-4 py-8">
    <p className="text-muted-foreground font-bold">
      {new Date(dateUtc).toLocaleString("en-US", { month: "short" })}
    </p>
    <p className="text-text font-black mb-2">
      {new Date(dateUtc).toLocaleString("en-US", { day: "numeric" })}
    </p>
    {children}
  </div>
);

export const DayWithWorkout = ({ dateUtc }: DayWithWorkoutProps) => {
  const { data: workouts } = useSuspenseQuery(
    convexQuery(api.prescribedWorkout.listForDate, { dateUtc }),
  );

  const getDisplay = (workout: (typeof workouts)[number]) => {
    if (workout.totalDistanceMeters !== undefined)
      return `${metersToMiles(workout.totalDistanceMeters)}mi`;
    if (workout.totalTimeSeconds !== undefined) return secondsToHMS(workout.totalTimeSeconds);
    return "";
  };

  return (
    <DayWithWorkoutSkeleton dateUtc={dateUtc}>
      {workouts.map((workout) => (
        <p className="text-center mb-1">
          {workout.timeOfDay ? toTitleCase(workout.timeOfDay) : ""} Run: {getDisplay(workout)}
        </p>
      ))}
    </DayWithWorkoutSkeleton>
  );
};
