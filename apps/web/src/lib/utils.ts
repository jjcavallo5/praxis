import type { ClassValue } from "clsx";
import type { api, DataModel } from "@praxis/api";
import type { FunctionReturnType } from "convex/server";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const DAY_MS = 1000 * 60 * 60 * 24;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const milesToMeters = (miles: number) => {
  return Math.round(miles * 1609);
};

export const metersToMiles = (meters: number) => {
  return (meters / 1609).toFixed(1);
};

export const secondsToHMS = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return [hrs > 0 && `${hrs}hr`, mins > 0 && `${mins}min`, `${secs}s`].filter(Boolean).join(" ");
};

export const utcDate = (date: Date = new Date()) => {
  return new Date(new Date(date).setUTCHours(0, 0, 0, 0));
};

export const getWeek = (base: Date) => {
  const dayIdx = base.getDay();
  const weekStart = base.setUTCHours(0, 0, 0, 0) - DAY_MS * dayIdx;
  return [1, 2, 3, 4, 5, 6, 7].map((day) => weekStart + DAY_MS * day);
};

export const toTitleCase = (str: string): string => {
  return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};

export const getDailyMileage = (
  workoutsByDay: FunctionReturnType<typeof api.prescribedWorkout.listForDate>[],
) => {
  return workoutsByDay.map((day) =>
    day.reduce((acc, curr) => acc + (curr.totalDistanceMeters ?? 0), 0.0),
  );
};
