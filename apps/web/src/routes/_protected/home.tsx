import AppHeader from "@/components/shared/AppHeader";
import { authStateFn } from "@/integrations/clerk/auth.functions";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@praxis/api";
import { convexQuery, convexAction } from "@convex-dev/react-query";
import {
  DayWithWorkout,
  DayWithWorkoutSkeleton,
} from "@/components/routes/_protected/home/DayWithWorkout";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { getWeek } from "@/lib/utils";

export const Route = createFileRoute("/_protected/home")({
  beforeLoad: () => authStateFn(),
  loader: async ({ context }) => {
    await Promise.all([
      getWeek(new Date()).map((dateUtc) =>
        context.queryClient.query(convexQuery(api.prescribedWorkout.listForDate, { dateUtc })),
      ),
    ]);
    return {
      stravaProfile: await context.queryClient.query(convexAction(api.strava.profile.get)),
      activities: await context.queryClient.query(
        convexAction(api.strava.activities.list, {
          before_s: Date.now() / 1000,
          after_s: Date.now() / 1000 - 60 * 60 * 24 * 7,
          page: 1,
        }),
      ),
    };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const context = Route.useRouteContext();
  const { stravaProfile, activities } = Route.useLoaderData();
  const add = useMutation(api.prescribedWorkout.createDefault);

  return (
    <main className="flex flex-col w-full min-h-screen items-center">
      <AppHeader />
      <div className="flex flex-col w-full max-w-[1000px] py-8 mb-6">
        <h1 className="text-xl font-bold italic">Welcome, {context.firstName ?? "to Praxis"}</h1>
        <img src={stravaProfile.profile} className="h-16 w-16" />
        <Button onClick={() => add({ dateUtc: new Date().setUTCHours(0, 0, 0, 0) })}>
          Add Workout
        </Button>
        <p>{activities.length} activities in the past 7 days</p>
        <h2 className="mb-2">Your Training</h2>
        <div className="grid grid-cols-7">
          {getWeek(new Date()).map((dateUtc) => (
            <Suspense fallback={<DayWithWorkoutSkeleton dateUtc={dateUtc} />}>
              <DayWithWorkout dateUtc={dateUtc} />
            </Suspense>
          ))}
        </div>
      </div>
    </main>
  );
}
