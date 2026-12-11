import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useConvexMutation } from "@convex-dev/react-query";
import { api } from "@praxis/api";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { ArrowRight, ChevronDown, LoaderCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { milesToMeters, utcDate } from "@/lib/utils";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

export const Route = createFileRoute("/_protected/workouts/create")({
  component: RouteComponent,
});

function RouteComponent() {
  const [date, setDate] = useState<Date>();
  const [distance, setDistance] = useState(0.0);
  const [notes, setNotes] = useState("");
  const create = useMutation({
    mutationFn: useConvexMutation(api.prescribedWorkout.create),
    onSuccess: () => {
      setDate(undefined);
      setDistance(0);
      setNotes("");
      toast.success("Workout created");
    },
    onError: () => toast.error("Failed to create workout"),
  });

  return (
    <main className="flex flex-col w-full h-full items-center">
      <h1 className="italic text-2xl font-bold">Create Workouts</h1>
      <div className="flex flex-col w-96 gap-2 mt-8">
        <Label>Workout Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="flex flex-row items-center justify-between text-left border-border"
            >
              {date?.toLocaleDateString("en-us", { day: "numeric", month: "short" }) ??
                "Select Date"}
              <ChevronDown />
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <Calendar selected={date} onSelect={setDate} defaultMonth={date} mode="single" />
          </PopoverContent>
        </Popover>
        <Label>Total Distance</Label>
        <Input
          value={distance}
          type="number"
          onChange={(e) => setDistance(e.target.valueAsNumber)}
          placeholder="Enter Distance"
        />
        <Label>Notes</Label>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter notes"
        />
        <Button
          variant="default"
          disabled={create.isPending}
          onClick={() =>
            create.mutate({
              totalDistanceMeters: milesToMeters(distance),
              notes,
              dateUtc: date ? utcDate(date) : utcDate(new Date()),
            })
          }
        >
          {create.isPending ? (
            <>
              <LoaderCircle className="animate-spin" />
              <p>Creating Workout...</p>
            </>
          ) : (
            <p>Add Workout &rarr;</p>
          )}
        </Button>
      </div>
    </main>
  );
}
