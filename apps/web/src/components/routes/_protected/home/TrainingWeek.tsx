import DayWithWorkout from "./DayWithWorkout";
import type { WorkoutType } from "@/lib/types";
import { getDailyMileage } from "@/lib/utils";

type TrainingWeekProps = {
  workouts: WorkoutType[][];
  datesUtc: number[];
};

const TrainingWeek = ({ workouts, datesUtc }: TrainingWeekProps) => {
  if (workouts.length !== datesUtc.length)
    throw new Error("TrainingWeek.tsx: workouts and datesUtc should have the same length");

  const dailyMileage = getDailyMileage(workouts);

  const getBarHeightForIndex = (idx: number) => {
    const maxDay = Math.max(...dailyMileage);
    if (maxDay === 0) return "h-[1px]";
    const todaysMileage = dailyMileage[idx];
    if (todaysMileage === undefined) return "h-[1px]";
    const heightPercent = (todaysMileage / maxDay) * 100;
    return `${heightPercent.toFixed(0)}%`;
  };

  return (
    <div className="flex flex-col">
      <h2 className="mb-2">Your Training</h2>
      <div className="grid grid-cols-7">
        {workouts.map((dayWorkouts, idx) => (
          <DayWithWorkout
            key={datesUtc[idx]}
            dateUtc={datesUtc[idx]!}
            workouts={dayWorkouts}
            barStyle={{
              height: getBarHeightForIndex(idx),
              backgroundColor: "#ff0000",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default TrainingWeek;
