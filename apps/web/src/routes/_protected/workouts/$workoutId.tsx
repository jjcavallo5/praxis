import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import type { Id } from "@praxis/api/convex/_generated/dataModel";
import { api, deserializeDate } from "@praxis/api";
import { metersToMiles, secondsToHMS, secondsToTime, speedToPace } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import WorkoutDataEntry from "@/components/routes/_protected/workoutId/WorkoutDataEntry";

export const Route = createFileRoute("/_protected/workouts/$workoutId")({
  component: RouteComponent,
  loader: async ({ context, params: { workoutId } }) => ({
    workout: await context.queryClient.query(
      convexQuery(api.prescribedWorkout.get, { workoutId: workoutId as Id<"prescribedWorkout"> }),
    ),
    activity: await context.queryClient.query(
      convexQuery(api.prescribedWorkout.findMatchingActivity, {
        workoutId: workoutId as Id<"prescribedWorkout">,
      }),
    ),
  }),
});

function RouteComponent() {
  const { workout, activity } = Route.useLoaderData();
  const router = useRouter();

  return (
    <main className="flex flex-col items-center">
      <div className="w-[720px] max-w-full px-4 flex flex-col mt-8">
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
            {deserializeDate(workout.serializedDate).toLocaleDateString("en-us", {
              month: "long",
              day: "numeric",
            })}
          </h1>
        </span>

        <div className="border-border border bg-card flex flex-col p-4">
          <h3 className="font-bold text-muted-foreground mb-2">Workout Notes</h3>
          <p className="mb-4">{workout.notes}</p>

          <div className="flex flex-row justify-between border-b border-border pb-2">
            <h3 className="font-bold text-muted-foreground">Planned</h3>
            <h3 className="font-bold text-muted-foreground">Completed</h3>
          </div>

          <WorkoutDataEntry
            label="distance"
            unit="mi"
            className="mt-2"
            planned={
              workout.totalDistanceMeters !== undefined
                ? metersToMiles(workout.totalDistanceMeters)
                : undefined
            }
            completed={
              activity?.distanceMeters !== undefined
                ? metersToMiles(activity.distanceMeters)
                : undefined
            }
          />

          <WorkoutDataEntry
            label="pace"
            unit="min/mi"
            className="mt-2"
            completed={activity ? speedToPace(activity.averageSpeedMPS) : undefined}
          />

          <WorkoutDataEntry
            label="time"
            className="mt-2"
            planned={
              workout.totalTimeSeconds !== undefined
                ? secondsToTime(workout.totalTimeSeconds)
                : undefined
            }
            completed={activity ? secondsToTime(activity.movingTimeS) : undefined}
          />
        </div>
      </div>
    </main>
  );
}
