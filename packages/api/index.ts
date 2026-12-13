export { api } from "./convex/_generated/api";
export type * from "./convex/_generated/dataModel.d.ts";

export const serializeDate = (date: Date = new Date()) => {
  return date.toLocaleDateString("en-us", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
};

export const deserializeDate = (date: string) => {
  const [month, day, year] = date.split("/").map(Number);
  if (!month || !day || !year) throw Error("Failed to deserialize date");
  return new Date(year, month - 1, day);
};

export const getWeek = (serializedDate: string) => {
  const date = deserializeDate(serializedDate);
  const daysSinceMonday = (date.getDay() + 6) % 7;

  const monday = new Date(date);
  monday.setDate(monday.getDate() - daysSinceMonday);

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(day.getDate() + index);
    return serializeDate(day);
  });
};
