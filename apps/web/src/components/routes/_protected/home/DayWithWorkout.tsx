import { metersToMiles, secondsToHMS } from "@/lib/utils";
import { useRouter } from "@tanstack/react-router";
import type { WorkoutType } from "@/lib/types";
import { deserializeDate, serializeDate } from "@praxis/api";

type DayWithWorkoutProps = {
  workouts: WorkoutType[];
  serializedDate: string;
};

const DayWithWorkout = ({ workouts, serializedDate }: DayWithWorkoutProps) => {
  const router = useRouter();

  const getDisplay = (workout: (typeof workouts)[number]) => {
    if (workout.totalDistanceMeters !== undefined)
      return `${metersToMiles(workout.totalDistanceMeters)}mi`;
    if (workout.totalTimeSeconds !== undefined) return secondsToHMS(workout.totalTimeSeconds);
    return "";
  };

  return (
    <div key={serializedDate} className="flex flex-col items-center px-4">
      {workouts.map((workout) => (
        <button
          key={workout._id}
          className="hover:bg-muted cursor-pointer rounded h-10 px-2"
          onClick={() =>
            router.navigate({ to: "/workouts/$workoutId", params: { workoutId: workout._id } })
          }
        >
          <p className="text-center mb-1">{getDisplay(workout)}</p>
        </button>
      ))}
      {workouts.length === 0 && (
        <p className="text-muted-foreground text-xs text-center h-10">Rest Day</p>
      )}
    </div>
  );
};

export default DayWithWorkout;
