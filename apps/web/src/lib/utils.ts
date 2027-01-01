import { deserializeDate, serializeDate } from "@praxis/api";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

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

export const secondsToTime = (seconds: number) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return [hrs > 0 && `${hrs}:`.padStart(3, "0"), `${mins}:`.padStart(3, "0"), `${secs}`]
    .filter(Boolean)
    .join("");
};

export const speedToPace = (speedMps: number) => {
  return secondsToTime(Math.round(1609 / speedMps));
};

export const toTitleCase = (str: string): string => {
  return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};

export const getDailyMileage = <T>(
  workoutsByDay: T[][],
  getDistance: (w: T) => number | undefined,
) => {
  return workoutsByDay.map((day) => day.reduce((acc, curr) => acc + (getDistance(curr) ?? 0), 0.0));
};

export const getCompletionStatus = (
  prescribed: number,
  completed: number,
  serializedDate: string,
) => {
  if (serializeDate() === serializedDate && completed === 0) return "pending";
  if (Date.now() < deserializeDate(serializedDate).getTime()) return "future";

  if (prescribed === 0 && completed === 0) return "completed";
  if (completed === 0) return "incomplete";
  if (prescribed === 0) return "incorrect";

  const ratio = completed / prescribed;
  if (ratio < 0.9 || ratio > 1.1) return "incorrect";
  if (ratio < 0.95 || ratio > 1.05) return "partial";
  return "completed";
};

export type CompletionStatus = ReturnType<typeof getCompletionStatus>;
