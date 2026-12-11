import { getWeek } from "@/lib/utils";
import { Suspense, useState } from "react";
import { DayWithWorkout, DayWithWorkoutSkeleton } from "./DayWithWorkout";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEK_MS = 1000 * 60 * 60 * 24 * 7;

const TrainingWeek = () => {
  const [weekBase, setWeekBase] = useState(new Date());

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
        {getWeek(weekBase).map((dateUtc) => (
          <Suspense fallback={<DayWithWorkoutSkeleton dateUtc={dateUtc} />} key={dateUtc}>
            <DayWithWorkout dateUtc={dateUtc} />
          </Suspense>
        ))}
      </div>
    </div>
  );
};

export default TrainingWeek;
