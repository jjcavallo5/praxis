import { cn } from "@/lib/utils";
import { deserializeDate, serializeDate } from "@praxis/api";

type CalendarDayProps = {
  serializedDate: string;
  className?: string;
};

const CalendarDay = ({ serializedDate, className }: CalendarDayProps) => (
  <div className={cn("flex flex-col items-center", className)}>
    <p className="text-muted-foreground font-bold">
      {deserializeDate(serializedDate).toLocaleString("en-US", { weekday: "short" })}
    </p>
    <div
      className={`flex items-center justify-center h-8 w-8 mb-2 rounded-full ${serializeDate() === serializedDate ? "bg-accent text-black" : ""}`}
    >
      <p className="text-center text-text font-black">
        {deserializeDate(serializedDate).toLocaleString("en-US", { day: "numeric" })}
      </p>
    </div>
  </div>
);

export default CalendarDay;
