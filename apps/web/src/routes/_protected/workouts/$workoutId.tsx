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
      <div className="w-[1000px] max-w-full px-4 flex flex-col mt-8">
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

        <div className="border-border border bg-card flex flex-col p-4">
          <p className="mb-4">{workout.notes}</p>
          <h3 className="font-bold text-muted-foreground">Planned</h3>
          {workout.totalDistanceMeters && (
            <h2 className="font-bold">{metersToMiles(workout.totalDistanceMeters)}mi</h2>
          )}
          {workout.totalTimeSeconds && (
            <h2 className="font-bold">{secondsToHMS(workout.totalTimeSeconds)}</h2>
          )}
        </div>
      </div>
    </main>
  );
}
