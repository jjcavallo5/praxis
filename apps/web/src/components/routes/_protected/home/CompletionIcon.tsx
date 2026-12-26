import type { CompletionStatus } from "@/lib/utils";
import { cn } from "cn";
import { CheckCircle, CircleAlert } from "lucide-react";

type CompletionIconProps = {
  status: CompletionStatus;
  size?: number;
  className?: string;
} & React.ComponentProps<typeof CheckCircle>;

const CompletionIcon = ({ status, className, size = 20, ...props }: CompletionIconProps) => (
  <div className={cn("flex items-center justify-center h-[20px]", className)}>
    {status === "completed" && <CheckCircle size={size} className="text-green-500" {...props} />}
    {status === "partial" && <CircleAlert size={size} className="text-yellow-300" {...props} />}
  </div>
);

export default CompletionIcon;
