import { Suspense, useState } from "react";
import { DayWithWorkout, DayWithWorkoutSkeleton } from "./DayWithWorkout";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WorkoutType } from "@/lib/types";
import { getDailyMileage } from "@/lib/utils";

const WEEK_MS = 1000 * 60 * 60 * 24 * 7;

type TrainingWeekProps = {
  workouts: WorkoutType[][];
  datesUtc: number[];
};

const TrainingWeek = ({ workouts, datesUtc }: TrainingWeekProps) => {
  const [weekBase, setWeekBase] = useState(new Date());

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

  const incrementWeek = () => {
    const newDate = weekBase.getTime() + WEEK_MS;
    setWeekBase(new Date(newDate));
  };

  const decrementWeek = () => {
    const newDate = weekBase.getTime() - WEEK_MS;
    setWeekBase(new Date(newDate));
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-row items-center justify-between">
        <h2 className="mb-2">Your Training</h2>
        <div className="flex flex-row items-center gap-1">
          <Button size="icon-sm" variant="outline" onClick={decrementWeek}>
            <ChevronLeft />
          </Button>
          <Button size="icon-sm" variant="outline" onClick={incrementWeek}>
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7">
        {workouts.map((dayWorkouts, idx) => (
          <Suspense
            fallback={<DayWithWorkoutSkeleton dateUtc={datesUtc[idx]!} />}
            key={datesUtc[idx]}
          >
            <DayWithWorkout
              dateUtc={datesUtc[idx]!}
              workouts={dayWorkouts}
              barStyle={{
                height: getBarHeightForIndex(idx),
                backgroundColor: "#ff0000",
              }}
            />
          </Suspense>
        ))}
      </div>
    </div>
  );
};

export default TrainingWeek;
