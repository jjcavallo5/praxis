import type { PropsWithChildren } from "react";
import { metersToMiles, secondsToHMS } from "@/lib/utils";
import { useRouter } from "@tanstack/react-router";
import type { WorkoutType } from "@/lib/types";

type DayWithWorkoutProps = {
  workouts: WorkoutType[];
  dateUtc: number;
  barStyle: React.CSSProperties;
};

export const DayWithWorkoutSkeleton = ({
  dateUtc,
  children,
}: PropsWithChildren<{ dateUtc: number }>) => (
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

export const DayWithWorkout = ({ workouts, dateUtc, barStyle }: DayWithWorkoutProps) => {
  const router = useRouter();

  const getDisplay = (workout: (typeof workouts)[number]) => {
    if (workout.totalDistanceMeters !== undefined)
      return `${metersToMiles(workout.totalDistanceMeters)}mi`;
    if (workout.totalTimeSeconds !== undefined) return secondsToHMS(workout.totalTimeSeconds);
    return "";
  };

  console.log(barStyle);

  return (
    <DayWithWorkoutSkeleton dateUtc={dateUtc}>
      {workouts.map((workout) => (
        <div className="flex flex-col items-center" key={workout._id}>
          <button
            className="hover:bg-muted cursor-pointer rounded py-1 px-2"
            onClick={() =>
              router.navigate({ to: "/workouts/$workoutId", params: { workoutId: workout._id } })
            }
          >
            <p className="text-center mb-1">{getDisplay(workout)}</p>
          </button>
          <div className="h-24 w-[16px] flex flex-col items-end justify-end">
            <div className={"w-[16px] rounded-t"} style={barStyle} />
          </div>
        </div>
      ))}
    </DayWithWorkoutSkeleton>
  );
};
