import { Button } from "@/components/ui/button";
import { DAY_MS } from "@praxis/api/convex/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

type WeekControlsProps = {
  dateBase: Date;
  setDateBase: (date: Date) => void;
};

const WeekControls = ({ dateBase, setDateBase }: WeekControlsProps) => (
  <div className="flex gap-2">
    <Button
      onClick={() => setDateBase(new Date(dateBase.getTime() - DAY_MS * 7))}
      variant="outline"
      size="icon-xs"
      className="cursor-pointer"
    >
      <ChevronLeft />
    </Button>
    <Button
      onClick={() => setDateBase(new Date(dateBase.getTime() + DAY_MS * 7))}
      variant="outline"
      size="icon-xs"
      className="cursor-pointer"
    >
      <ChevronRight />
    </Button>
  </div>
);

export default WeekControls;
