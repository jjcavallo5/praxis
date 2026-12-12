import type { FunctionReturnType } from "convex/server";
import { api } from "@praxis/api";

export type WorkoutType = FunctionReturnType<typeof api.prescribedWorkout.listForDate>[number];
