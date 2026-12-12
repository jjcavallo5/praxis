import AppHeader from "@/components/shared/AppHeader";
import { authStateFn } from "@/integrations/clerk/auth.functions";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@praxis/api";
import { convexQuery } from "@convex-dev/react-query";
import TrainingWeek from "@/components/routes/_protected/home/TrainingWeek";
import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";

export const Route = createFileRoute("/_protected/home")({
  beforeLoad: () => authStateFn(),
  loader: ({ context }) =>
    context.queryClient.query(
      convexQuery(api.prescribedWorkout.listForWeek, {
        dateUtc: new Date().setUTCHours(0, 0, 0, 0),
      }),
    ),
  component: RouteComponent,
});

function RouteComponent() {
  const context = Route.useRouteContext();

  return (
    <main className="flex flex-col w-full min-h-screen items-center text-sm lg:text-lg">
      <AppHeader />
      <div className="flex flex-col w-full max-w-[1000px] py-8 mb-6 px-2">
        <h1 className="text-xl font-bold italic mb-2">
          Welcome, {context.firstName ?? "to Praxis"}
        </h1>
        <Suspense fallback={<Spinner />}>
          <TrainingWeek />
        </Suspense>
      </div>
    </main>
  );
}
