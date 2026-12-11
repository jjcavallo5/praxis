import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "@praxis/api";
import type { PropsWithChildren } from "react";
import { metersToMiles, secondsToHMS, toTitleCase } from "@/lib/utils";
import { useRouter } from "@tanstack/react-router";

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
  const router = useRouter();

  const getDisplay = (workout: (typeof workouts)[number]) => {
    if (workout.totalDistanceMeters !== undefined)
      return `${metersToMiles(workout.totalDistanceMeters)}mi`;
    if (workout.totalTimeSeconds !== undefined) return secondsToHMS(workout.totalTimeSeconds);
    return "";
  };

  return (
    <DayWithWorkoutSkeleton dateUtc={dateUtc}>
      {workouts.map((workout) => (
        <button
          key={workout._id}
          className="hover:bg-muted cursor-pointer rounded py-1 px-2"
          onClick={() =>
            router.navigate({ to: "/workouts/$workoutId", params: { workoutId: workout._id } })
          }
        >
          <p className="text-center mb-1">{getDisplay(workout)}</p>
        </button>
      ))}
    </DayWithWorkoutSkeleton>
  );
};
