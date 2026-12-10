import { createFileRoute } from "@tanstack/react-router";
import { useConvexMutation } from "@convex-dev/react-query";
import { api } from "@praxis/api";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_protected/workouts/create")({
  component: RouteComponent,
});

function RouteComponent() {
  const createWorkout = useConvexMutation(api.prescribedWorkout.createDefault);

  return (
    <main className="flex flex-col w-full h-full items-center">
      <h1 className="italics">Create Workouts</h1>
    </main>
  );
}
