import DayWithWorkout from "./DayWithWorkout";
import { getDailyMileage, cn, metersToMiles, getCompletionStatus } from "@/lib/utils";
import { convexQuery } from "@convex-dev/react-query";
import { api, deserializeDate, getWeek, serializeDate } from "@praxis/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import WeekControls from "./WeekControls";
import CompletionIcon from "./CompletionIcon";
import DayGraph from "./DayGraph";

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
          <div className="flex flex-col" key={datesForWeek[idx]}>
            <DayWithWorkout serializedDate={datesForWeek[idx]!} workouts={dayWorkouts} />

            <CompletionIcon
              status={getCompletionStatus(
                prescribedDailyMileage[idx] ?? 0,
                completedDailyMileage[idx] ?? 0,
              )}
            />

            <DayGraph
              className="mt-1"
              maxDayMileage={Math.max(...prescribedDailyMileage, ...completedDailyMileage)}
              dayPrescribedMiles={prescribedDailyMileage[idx] ?? 0}
              dayCompletedMiles={completedDailyMileage[idx] ?? 0}
            />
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
