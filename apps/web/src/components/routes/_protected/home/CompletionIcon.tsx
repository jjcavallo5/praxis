import type { CompletionStatus } from "@/lib/utils";
import { cn } from "cn";
import { CheckCircle, CircleAlert, CircleQuestionMark, CircleX, Timer } from "lucide-react";

type CompletionIconProps = {
  status: CompletionStatus;
  size?: number;
  className?: string;
} & React.ComponentProps<typeof CheckCircle>;

const CompletionIcon = ({ status, className, size = 20, ...props }: CompletionIconProps) => (
  <div className={cn("flex items-center justify-center h-[20px]", className)}>
    {status === "pending" && (
      <Timer size={size} className="text-gray-500" {...props} data-testid="pending" />
    )}
    {status === "incomplete" && (
      <CircleX size={size} className="text-red-500" {...props} data-testid="incomplete" />
    )}
    {status === "completed" && (
      <CheckCircle size={size} className="text-green-500" {...props} data-testid="completed" />
    )}
    {status === "partial" && (
      <CircleAlert size={size} className="text-yellow-300" {...props} data-testid="partial" />
    )}
    {status === "incorrect" && (
      <CircleQuestionMark
        size={size}
        className="text-orange-500"
        {...props}
        data-testid="incorrect"
      />
    )}
  </div>
);

export default CompletionIcon;
