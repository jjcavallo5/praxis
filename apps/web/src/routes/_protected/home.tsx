import AppHeader from "@/components/shared/AppHeader";
import { authStateFn } from "@/integrations/clerk/auth.functions";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@praxis/api";
import { convexQuery } from "@convex-dev/react-query";
import { getWeek } from "@/lib/utils";
import TrainingWeek from "@/components/routes/_protected/home/TrainingWeek";

export const Route = createFileRoute("/_protected/home")({
  beforeLoad: () => authStateFn(),
  loader: async ({ context }) =>
    Promise.all(
      getWeek(new Date()).map((dateUtc) =>
        context.queryClient.query(convexQuery(api.prescribedWorkout.listForDate, { dateUtc })),
      ),
    ),
  component: RouteComponent,
});

function RouteComponent() {
  const context = Route.useRouteContext();
  const workouts = Route.useLoaderData();

  return (
    <main className="flex flex-col w-full min-h-screen items-center text-sm lg:text-lg">
      <AppHeader />
      <div className="flex flex-col w-full max-w-[1000px] py-8 mb-6 px-2">
        <h1 className="text-xl font-bold italic">Welcome, {context.firstName ?? "to Praxis"}</h1>
        <TrainingWeek workouts={workouts} datesUtc={getWeek(new Date())} />
      </div>
    </main>
  );
}
