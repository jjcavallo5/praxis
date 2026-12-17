import AppHeader from "@/components/shared/AppHeader";
import { authStateFn } from "@/integrations/clerk/auth.functions";
import { createFileRoute } from "@tanstack/react-router";
import { api, deserializeDate, serializeDate } from "@praxis/api";
import { convexQuery } from "@convex-dev/react-query";
import TrainingWeek from "@/components/routes/_protected/home/TrainingWeek";
import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { z } from "zod";
import { useAction } from "convex/react";
import { Button } from "@/components/ui/button";

const homeSearchSchema = z.object({
  week: z
    .string()
    .refine((week) => {
      try {
        return serializeDate(deserializeDate(week)) === week;
      } catch {
        return false;
      }
    }, "Invalid week date")
    .optional()
    .catch(undefined),
});

export const Route = createFileRoute("/_protected/home")({
  validateSearch: homeSearchSchema,
  beforeLoad: () => authStateFn(),
  loaderDeps: ({ search }) => ({ week: search.week }),
  loader: ({ context, deps }) =>
    context.queryClient.query(
      convexQuery(api.prescribedWorkout.listForWeek, {
        serializedDate: deps.week ?? serializeDate(),
      }),
    ),
  component: RouteComponent,
});

function RouteComponent() {
  const context = Route.useRouteContext();
  const { week } = Route.useSearch();
  const navigate = Route.useNavigate();

  const doSomething = useAction(api.strava.activities.list);

  return (
    <main className="flex flex-col w-full min-h-screen items-center text-sm lg:text-lg">
      <AppHeader />
      <div className="flex flex-col w-full max-w-[1000px] py-8 mb-6 px-2">
        <h1 className="text-xl font-bold italic mb-2">
          Welcome, {context.firstName ?? "to Praxis"}
        </h1>
        <Suspense fallback={<Spinner />}>
          <TrainingWeek
            dateBase={week ? deserializeDate(week) : new Date()}
            setDateBase={(date) =>
              navigate({
                search: (previous) => ({ ...previous, week: serializeDate(date) }),
                replace: true,
                resetScroll: false,
              })
            }
          />
        </Suspense>
        <Button
          onClick={async () => {
            const something = await doSomething({
              before_s: Date.now() / 1000,
              after_s: Date.now() / 1000 - 60 * 60 * 24 * 3,
              page: 1,
            });
            console.log(something);
          }}
        >
          Show Activities!
        </Button>
      </div>
    </main>
  );
}
