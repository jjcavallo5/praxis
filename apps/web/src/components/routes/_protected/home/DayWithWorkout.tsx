import { metersToMiles, secondsToHMS } from "@/lib/utils";
import { useRouter } from "@tanstack/react-router";
import type { WorkoutType } from "@/lib/types";
import { deserializeDate, serializeDate } from "@praxis/api";

type DayWithWorkoutProps = {
  workouts: WorkoutType[];
  serializedDate: string;
  barStyle: React.CSSProperties;
};

const DayWithWorkout = ({ workouts, serializedDate, barStyle }: DayWithWorkoutProps) => {
  const router = useRouter();
  const todaySerialized = serializeDate();

  const getDisplay = (workout: (typeof workouts)[number]) => {
    if (workout.totalDistanceMeters !== undefined)
      return `${metersToMiles(workout.totalDistanceMeters)}mi`;
    if (workout.totalTimeSeconds !== undefined) return secondsToHMS(workout.totalTimeSeconds);
    return "";
  };

  return (
    <div key={serializedDate} className="flex flex-col items-center px-4">
      <p className="text-muted-foreground font-bold">
        {deserializeDate(serializedDate).toLocaleString("en-US", { weekday: "short" })}
      </p>
      <div
        className={`flex items-center justify-center h-8 w-8 mb-2 rounded-full ${todaySerialized === serializedDate ? "bg-accent text-black" : ""}`}
      >
        <p className="text-center text-text font-black">
          {deserializeDate(serializedDate).toLocaleString("en-US", { day: "numeric" })}
        </p>
      </div>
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

      {workouts.length === 0 && (
        <p className="text-muted-foreground text-xs text-center">Rest Day</p>
      )}

      <div className="h-24 mt-1 w-[16px] flex flex-col items-end justify-end">
        <div className={"w-[16px] rounded-t bg-accent"} style={barStyle} />
      </div>
    </div>
  );
};

export default DayWithWorkout;
