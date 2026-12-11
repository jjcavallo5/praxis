import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { Id } from "@praxis/api/convex/_generated/dataModel";
import { api } from "@praxis/api";
import { metersToMiles, secondsToHMS } from "@/lib/utils";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_protected/workouts/$workoutId")({
  component: RouteComponent,
  loader: ({ context, params: { workoutId } }) =>
    context.queryClient.query(
      convexQuery(api.prescribedWorkout.get, { workoutId: workoutId as Id<"prescribedWorkout"> }),
    ),
});

function RouteComponent() {
  const workout = Route.useLoaderData();

  return (
    <main className="flex flex-col items-center">
      <div className="max-w-[1000px] flex flex-col">
        <h1>
          Workout for {new Date(workout.dateUtc).toLocaleDateString("en-us", { month: "long" })}
        </h1>
        {workout.totalDistanceMeters && (
          <span>
            <p className="text-muted-foreground">Total Distance:</p>
            <p>{metersToMiles(workout.totalDistanceMeters)}</p>
          </span>
        )}
        {workout.totalTimeSeconds && (
          <span>
            <p className="text-muted-foreground">Total Time:</p>
            <p>{secondsToHMS(workout.totalTimeSeconds)}</p>
          </span>
        )}
        <Label>Notes</Label>
        {workout.notes ? <p>{workout.notes}</p> : <p className="text-muted-foreground">No notes</p>}
      </div>
    </main>
  );
}
