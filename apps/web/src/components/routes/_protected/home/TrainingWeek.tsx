import { useState } from "react";
import DayWithWorkout from "./DayWithWorkout";
import { getDailyMileage, getWeek, utcDate } from "@/lib/utils";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "@praxis/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import WeekControls from "./WeekControls";

const TrainingWeek = () => {
  const [dateBase, setDateBase] = useState(utcDate());
  const datesUtc = getWeek(dateBase);

  const { data: workouts } = useSuspenseQuery(
    convexQuery(api.prescribedWorkout.listForWeek, { dateUtc: dateBase.setUTCHours(0, 0, 0, 0) }),
  );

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
      <div className="flex flex-row justify-between items-center mt-4 mb-2">
        <h2 className="mb-2">Your Training</h2>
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
