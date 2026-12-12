import { useState } from "react";
import DayWithWorkout from "./DayWithWorkout";
import { getDailyMileage, getWeek, utcDate, cn } from "@/lib/utils";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "@praxis/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import WeekControls from "./WeekControls";

type TrainingWeekProps = {
  className?: string;
};

const TrainingWeek = ({ className }: TrainingWeekProps) => {
  const [dateBase, setDateBase] = useState(utcDate());
  const datesUtc = getWeek(dateBase);

  const { data: workouts } = useSuspenseQuery(
    convexQuery(api.prescribedWorkout.listForWeek, { dateUtc: dateBase.setUTCHours(0, 0, 0, 0) }),
  );

  const dailyMileage = getDailyMileage(workouts);

  const getBarHeightForIndex = (idx: number) => {
    const maxDay = Math.max(...dailyMileage);
    if (maxDay === 0) return "0%";
    const todaysMileage = dailyMileage[idx];
    if (todaysMileage === undefined) return "0%";
    const heightPercent = (todaysMileage / maxDay) * 100;
    return `${heightPercent.toFixed(0)}%`;
  };

  return (
    <div className={cn("flex flex-col border-border border rounded bg-card", className)}>
      <div className="flex flex-row justify-between items-center p-4 mb-2 bg-muted">
        <h3 className="font-bold italic text-muted-foreground">
          {dateBase.toLocaleDateString("en-us", { month: "long" })}
        </h3>
        <WeekControls dateBase={dateBase} setDateBase={setDateBase} />
      </div>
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
