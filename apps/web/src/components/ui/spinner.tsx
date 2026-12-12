import { cn } from "cn";
import { LoaderCircle } from "lucide-react";

type SpinnerProps = {
  className?: string;
} & React.ComponentProps<typeof LoaderCircle>;

export const Spinner = ({ className, ...props }: SpinnerProps) => (
  <div className={cn("h-full w-full flex items-center justify-center", className)}>
    <LoaderCircle className="animate-spin" {...props} />
  </div>
);
