import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import type { Id } from "@praxis/api/convex/_generated/dataModel";
import { api } from "@praxis/api";
import { metersToMiles, secondsToHMS } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_protected/workouts/$workoutId")({
  component: RouteComponent,
  loader: ({ context, params: { workoutId } }) =>
    context.queryClient.query(
      convexQuery(api.prescribedWorkout.get, { workoutId: workoutId as Id<"prescribedWorkout"> }),
    ),
});

function RouteComponent() {
  const workout = Route.useLoaderData();
  const router = useRouter();

  return (
    <main className="flex flex-col items-center">
      <div className="max-w-[1000px] flex flex-col mt-8">
        <span className="flex flex-row items-center mb-8">
          <Button
            variant="ghost"
            size="icon"
            className="mr-4"
            onClick={() => router.history.back()}
          >
            <ArrowLeft />
          </Button>
          <h1 className="text-2xl italic font-bold">
            Workout for{" "}
            {new Date(workout.dateUtc).toLocaleDateString("en-us", {
              month: "long",
              day: "numeric",
            })}
          </h1>
        </span>
        {workout.totalDistanceMeters && (
          <span className="flex flex-row items-center gap-1">
            <p className="text-muted-foreground">Total Distance:</p>
            <p>{metersToMiles(workout.totalDistanceMeters)}</p>
          </span>
        )}
        {workout.totalTimeSeconds && (
          <span className="flex flex-row items-center gap-1">
            <p className="text-muted-foreground">Total Time:</p>
            <p>{secondsToHMS(workout.totalTimeSeconds)}</p>
          </span>
        )}
        <Label>Notes:</Label>
        {workout.notes ? <p>{workout.notes}</p> : <p className="text-muted-foreground">No notes</p>}
      </div>
    </main>
  );
}
