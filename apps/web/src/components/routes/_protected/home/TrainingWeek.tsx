import { useState } from "react";
import DayWithWorkout from "./DayWithWorkout";
import { getDailyMileage, cn } from "@/lib/utils";
import { convexQuery } from "@convex-dev/react-query";
import { api, getWeek, serializeDate } from "@praxis/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import WeekControls from "./WeekControls";

type TrainingWeekProps = {
  className?: string;
};

const TrainingWeek = ({ className }: TrainingWeekProps) => {
  const [dateBase, setDateBase] = useState(new Date());
  const datesForWeek = getWeek(serializeDate(dateBase));

  const { data: workouts } = useSuspenseQuery(
    convexQuery(api.prescribedWorkout.listForWeek, { serializedDate: serializeDate(dateBase) }),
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
            key={datesForWeek[idx]}
            serializedDate={datesForWeek[idx]!}
            workouts={dayWorkouts}
            barStyle={{
              height: getBarHeightForIndex(idx),
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default TrainingWeek;
