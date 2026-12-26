import { getCompletionStatus } from "@/lib/utils";
import { cn } from "cn";
import CompletionIcon from "./CompletionIcon";

type DayGraphProps = {
  serializedDate: string;
  maxDayMileage: number;
  dayPrescribedMiles: number;
  dayCompletedMiles: number;
  className?: string;
};

const DayGraph = ({
  className,
  serializedDate,
  maxDayMileage,
  dayPrescribedMiles,
  dayCompletedMiles,
}: DayGraphProps) => {
  const getBarHeight = (variant: "completed" | "prescribed") => {
    if (maxDayMileage === 0) return "0%";
    const todaysMileage = variant === "completed" ? dayCompletedMiles : dayPrescribedMiles;
    if (todaysMileage === undefined) return "0%";
    const heightPercent = (todaysMileage / maxDayMileage) * 100;
    return `${heightPercent.toFixed(0)}%`;
  };

  const getCompletedBarColor = () => {
    const status = getCompletionStatus(dayPrescribedMiles, dayCompletedMiles, serializedDate);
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

  return (
    <div className="h-36 w-full flex flex-col items-center gap-1">
      <CompletionIcon
        status={getCompletionStatus(dayPrescribedMiles, dayCompletedMiles, serializedDate)}
      />
      <div className={cn("h-24 w-full flex flex-row justify-center items-end gap-1", className)}>
        {dayPrescribedMiles > 0 && (
          <div
            className="w-[16px] rounded-t bg-accent"
            style={{ height: getBarHeight("prescribed") }}
          />
        )}
        {dayCompletedMiles > 0 && (
          <div
            className={cn("w-[16px] rounded-t bg-accent", getCompletedBarColor())}
            style={{ height: getBarHeight("completed") }}
          />
        )}
      </div>
    </div>
  );
};

export default DayGraph;
