import DayWithWorkout from "./DayWithWorkout";
import { getDailyMileage, cn, metersToMiles } from "@/lib/utils";
import { convexQuery } from "@convex-dev/react-query";
import { api, deserializeDate, getWeek, serializeDate } from "@praxis/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import WeekControls from "./WeekControls";
import { CheckCircle, CircleAlert } from "lucide-react";

type TrainingWeekProps = {
  className?: string;
  dateBase: Date;
  setDateBase: (date: Date) => void;
};

const TrainingWeek = ({ className, dateBase, setDateBase }: TrainingWeekProps) => {
  const datesForWeek = getWeek(serializeDate(dateBase));

  const { data: workouts } = useSuspenseQuery(
    convexQuery(api.prescribedWorkout.listForWeek, { serializedDate: serializeDate(dateBase) }),
  );

  const { data: completed } = useSuspenseQuery(
    convexQuery(api.strava.activities.listForWeek, { serializedDate: serializeDate(dateBase) }),
  );

  const prescribedDailyMileage = getDailyMileage(workouts, (w) => w.totalDistanceMeters);
  const prescribedWeekTotal = prescribedDailyMileage.reduce((acc, curr) => acc + curr, 0);

  const completedDailyMileage = getDailyMileage(completed, (c) => c.distanceMeters);
  const completedWeekTotal = completedDailyMileage.reduce((acc, curr) => acc + curr, 0);

  const getCompleteStatus = (prescribed: number, completed: number) => {
    if (completed === 0) return "incomplete";
    if (prescribed === 0 && completed === 0) return "completed";
    if (prescribed === 0) return "incorrect";

    const ratio = completed / prescribed;
    if (ratio < 0.9 || ratio > 1.1) return "incorrect";
    if (ratio < 0.95 || ratio > 1.05) return "partial";
    return "completed";
  };

  const getCompletedBarColor = (status: ReturnType<typeof getCompleteStatus>) => {
    switch (status) {
      case "incomplete":
        return "bg-gray-500";
      case "incorrect":
        return "bg-red-500";
      case "partial":
        return "bg-yellow-300";
      default:
        return "bg-green-500";
    }
  };

  const getBarHeightForIndex = (idx: number, variant: "completed" | "prescribed") => {
    const maxDay = Math.max(...prescribedDailyMileage, ...completedDailyMileage);
    if (maxDay === 0) return "0%";
    const todaysMileage =
      variant === "completed" ? completedDailyMileage[idx] : prescribedDailyMileage[idx];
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
          <div className="flex flex-col">
            <DayWithWorkout
              key={datesForWeek[idx]}
              serializedDate={datesForWeek[idx]!}
              workouts={dayWorkouts}
            />
            {dayWorkouts.length === 0 && (
              <p className="text-muted-foreground text-xs text-center">Rest Day</p>
            )}

            <div className="flex items-center justify-center h-[20px]">
              {getCompleteStatus(
                prescribedDailyMileage[idx] ?? 0,
                completedDailyMileage[idx] ?? 0,
              ) === "completed" && <CheckCircle size={20} className="text-green-500" />}

              {getCompleteStatus(
                prescribedDailyMileage[idx] ?? 0,
                completedDailyMileage[idx] ?? 0,
              ) === "partial" && <CircleAlert size={20} className="text-yellow-300" />}
            </div>

            <div className="h-24 w-full mt-1 flex flex-row items-end justify-center gap-1">
              <div
                className={"w-[16px] rounded-t bg-accent"}
                style={{
                  height: getBarHeightForIndex(idx, "prescribed"),
                }}
              />
              <div
                className={cn(
                  "w-[16px] rounded-t bg-accent",
                  getCompletedBarColor(
                    getCompleteStatus(
                      prescribedDailyMileage[idx] ?? 0,
                      completedDailyMileage[idx] ?? 0,
                    ),
                  ),
                )}
                style={{
                  height: getBarHeightForIndex(idx, "completed"),
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="bg-muted flex flex-row justify-between py-2 px-4">
        <p className="text-muted-foreground text-sm">
          {deserializeDate(datesForWeek[0]!).toLocaleDateString("en-us", {
            month: "short",
            day: "numeric",
          })}{" "}
          -{" "}
          {deserializeDate(datesForWeek.at(-1)!).toLocaleDateString("en-us", {
            month: "short",
            day: "numeric",
          })}
        </p>
        <div className="flex flex-row">
          <p className="text-muted-foreground text-sm">Total:</p>
          <p className="font-bold text-sm ml-2">
            {metersToMiles(completedWeekTotal)} / {metersToMiles(prescribedWeekTotal)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TrainingWeek;
