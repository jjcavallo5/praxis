import { metersToMiles, secondsToHMS, utcDate } from "@/lib/utils";
import { useRouter } from "@tanstack/react-router";
import type { WorkoutType } from "@/lib/types";

type DayWithWorkoutProps = {
  workouts: WorkoutType[];
  dateUtc: number;
  barStyle: React.CSSProperties;
};

const DayWithWorkout = ({ workouts, dateUtc, barStyle }: DayWithWorkoutProps) => {
  const router = useRouter();
  const todayUtc = utcDate().getTime();

  const getDisplay = (workout: (typeof workouts)[number]) => {
    if (workout.totalDistanceMeters !== undefined)
      return `${metersToMiles(workout.totalDistanceMeters)}mi`;
    if (workout.totalTimeSeconds !== undefined) return secondsToHMS(workout.totalTimeSeconds);
    return "";
  };

  return (
    <div key={dateUtc} className="flex flex-col items-center px-4">
      <p className="text-muted-foreground font-bold">
        {new Date(dateUtc).toLocaleString("en-US", { weekday: "short" })}
      </p>
      <p
        className={`aspect-square ${todayUtc === dateUtc ? "bg-accent text-black" : ""} text-center rounded-full text-text font-black mb-2`}
      >
        {new Date(dateUtc).toLocaleString("en-US", { day: "numeric" })}
      </p>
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
      <div className="h-24 mt-1 w-[16px] flex flex-col items-end justify-end">
        <div className={"w-[16px] rounded-t bg-accent"} style={barStyle} />
      </div>
    </div>
  );
};

export default DayWithWorkout;
