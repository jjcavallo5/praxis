import { cn } from "cn";

type WorkoutDataEntryProps = {
  label: string;
  planned?: string;
  completed?: string;
  className?: string;
};

const WorkoutDataEntry = ({ label, planned, completed, className }: WorkoutDataEntryProps) => (
  <div className={cn("flex flex-row items-center justify-between", className)}>
    <h2 className="font-bold">{planned || "-"}</h2>
    <p className="text-muted-foreground text-xs">{label.toUpperCase()}</p>
    <h2 className="font-bold">{completed || "-"}</h2>
  </div>
);

export default WorkoutDataEntry;
