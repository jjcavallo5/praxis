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
