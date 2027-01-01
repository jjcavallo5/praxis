import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import type { Id } from "@praxis/api/convex/_generated/dataModel";
import { api, deserializeDate } from "@praxis/api";
import { metersToMiles, secondsToHMS, secondsToTime, speedToPace } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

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
            {deserializeDate(workout.serializedDate).toLocaleDateString("en-us", {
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

        {activity && (
          <div className="flex flex-row w-full mt-8 self-center px-4">
            <div className="grid grid-cols-2 gap-2">
              <p className="text-muted-foreground ">Distance: </p>
              <p>{metersToMiles(activity.distanceMeters)} mi</p>
              <p className="text-muted-foreground ">Pace: </p>
              <p>{speedToPace(activity.averageSpeedMPS)} min/mi</p>
              <p className="text-muted-foreground">Moving Time: </p>
              <p>{secondsToTime(activity.movingTimeS)}</p>
              <p className="text-muted-foreground">Elapsed Time: </p>
              <p>{secondsToTime(activity.elapsedTimeS)}</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
