import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const metersToMiles = (meters: number) => {
  return (meters / 1609).toFixed(1);
};

export const secondsToHMS = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return [hrs > 0 && `${hrs}hr`, mins > 0 && `${mins}min`, `${secs}s`].filter(Boolean).join(" ");
};

export const utcDate = (date: Date) => {
  return new Date(date).setUTCHours(0, 0, 0, 0);
};

export const toTitleCase = (str: string): string => {
  return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};
