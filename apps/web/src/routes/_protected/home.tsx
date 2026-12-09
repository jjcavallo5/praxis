import AppHeader from "@/components/shared/AppHeader";
import { authStateFn } from "@/integrations/clerk/auth.functions";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@praxis/api";
import { convexQuery, convexAction } from "@convex-dev/react-query";
import { Button } from "@/components/ui/button";

const DAY_MS = 1000 * 60 * 60 * 24;

const getDays = () => {
  const today = new Date().setUTCHours(0, 0, 0, 0);
  return [6, 5, 4, 3, 2, 1, 0].map((day) => today - DAY_MS * day);
};

export const Route = createFileRoute("/_protected/home")({
  beforeLoad: () => authStateFn(),
  loader: async ({ context }) => ({
    weeksWorkouts: await Promise.all(
      getDays().map((dateUtc) =>
        context.queryClient.query(convexQuery(api.prescribedWorkout.listForDate, { dateUtc })),
      ),
    ),
    stravaProfile: await context.queryClient.query(convexAction(api.strava.profile.get)),
    activities: await context.queryClient.query(
      convexAction(api.strava.activities.list, {
        before_s: Date.now() / 1000,
        after_s: Date.now() / 1000 - 60 * 60 * 24 * 7,
        page: 1,
      }),
    ),
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const context = Route.useRouteContext();
  const { stravaProfile, activities } = Route.useLoaderData();

  return (
    <main className="flex flex-col w-full min-h-screen items-center">
      <AppHeader />
      <div className="flex flex-col w-full max-w-[1000px] py-8 mb-6">
        <h1 className="text-xl font-bold italic">Welcome, {context.firstName ?? "to Praxis"}</h1>
        <img src={stravaProfile.profile} className="h-16 w-16" />
        <p>{activities.length} activities in the past 7 days</p>
        <h2 className="mb-2">Your Training</h2>
        <div className="grid grid-cols-7">
          {getDays().map((dateUtc) => (
            <div key={dateUtc} className="flex flex-col items-center px-4 py-8">
              <p className="text-muted-foreground font-bold">
                {new Date(dateUtc).toLocaleString("en-US", { month: "short" })}
              </p>
              <p className="text-text font-black">
                {new Date(dateUtc).toLocaleString("en-US", { day: "numeric" })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
