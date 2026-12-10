import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useConvexMutation } from "@convex-dev/react-query";
import { api } from "@praxis/api";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

export const Route = createFileRoute("/_protected/workouts/create")({
  component: RouteComponent,
});

function RouteComponent() {
  const [date, setDate] = useState<Date>();
  const createWorkout = useConvexMutation(api.prescribedWorkout.createDefault);

  return (
    <main className="flex flex-col w-full h-full items-center">
      <h1 className="italics">Create Workouts</h1>
      <Popover>
        <PopoverTrigger>
          {date?.toLocaleDateString("en-us", { day: "numeric", month: "short" }) ?? "Select Date"}
        </PopoverTrigger>
        <PopoverContent>
          <Calendar selected={date} onSelect={setDate} defaultMonth={date} mode="single" />
        </PopoverContent>
      </Popover>
    </main>
  );
}
