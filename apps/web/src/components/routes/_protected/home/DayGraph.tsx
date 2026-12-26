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
    if (maxDayMileage === 0) return "1%";
    const todaysMileage = variant === "completed" ? dayCompletedMiles : dayPrescribedMiles;
    if (todaysMileage === 0) return "1%";
    const heightPercent = (todaysMileage / maxDayMileage) * 100;
    return `${heightPercent.toFixed(0)}%`;
  };

  const getCompletedBarColor = () => {
    const status = getCompletionStatus(dayPrescribedMiles, dayCompletedMiles, serializedDate);
    switch (status) {
      case "incorrect":
        return "bg-orange-500";
      case "partial":
        return "bg-yellow-300";
      case "completed":
        return "bg-green-500";
      case "incomplete":
        return "bg-red-500";
      default:
        "bg-gray-500";
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-1">
      <CompletionIcon
        status={getCompletionStatus(dayPrescribedMiles, dayCompletedMiles, serializedDate)}
      />
      <div className={cn("h-24 w-full flex flex-row justify-center items-end gap-1", className)}>
        <div
          className="w-[16px] rounded-t bg-accent"
          style={{ height: getBarHeight("prescribed") }}
          data-testid="prescribed-bar"
        />
        <div
          className={cn("w-[16px] rounded-t bg-accent", getCompletedBarColor())}
          style={{ height: getBarHeight("completed") }}
          data-testid="completed-bar"
        />
      </div>
    </div>
  );
};

export default DayGraph;
