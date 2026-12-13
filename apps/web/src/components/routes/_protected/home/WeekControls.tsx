import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

type WeekControlsProps = {
  dateBase: Date;
  setDateBase: (date: Date) => void;
};

const WeekControls = ({ dateBase, setDateBase }: WeekControlsProps) => (
  <div className="flex gap-2">
    <Button
      onClick={() => {
        const newDate = new Date(dateBase);
        newDate.setDate(dateBase.getDate() - 7);
        setDateBase(newDate);
      }}
      variant="outline"
      size="icon-xs"
      className="cursor-pointer"
    >
      <ChevronLeft />
    </Button>
    <Button
      onClick={() => {
        const newDate = new Date(dateBase);
        newDate.setDate(dateBase.getDate() + 7);
        setDateBase(newDate);
      }}
      variant="outline"
      size="icon-xs"
      className="cursor-pointer"
    >
      <ChevronRight />
    </Button>
  </div>
);

export default WeekControls;
