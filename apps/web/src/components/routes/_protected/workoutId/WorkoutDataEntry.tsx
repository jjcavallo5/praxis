import { cn } from "cn";

type WorkoutDataEntryProps = {
  label: string;
  unit?: string;
  planned?: string;
  completed?: string;
  className?: string;
};

const WorkoutDataEntry = ({
  label,
  unit,
  planned,
  completed,
  className,
}: WorkoutDataEntryProps) => (
  <div className={cn("flex flex-row items-center justify-between", className)}>
    <h2 className="font-bold flex-1">
      {planned || "-"}
      <p className="text-xs text-muted-foreground pl-1">{unit ?? ""}</p>
    </h2>

    <p className="text-muted-foreground text-xs">{label.toUpperCase()}</p>

    <h2 className="font-bold flex-1 text-right">
      {completed || "-"}
      <p className="text-xs text-muted-foreground pl-1">{unit ?? ""}</p>
    </h2>
  </div>
);

export default WorkoutDataEntry;
