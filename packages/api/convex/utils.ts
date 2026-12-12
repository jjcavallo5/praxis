import type { GenericQueryCtx, GenericMutationCtx } from "convex/server";
import type { DataModel } from "./_generated/dataModel";
import { ConvexError } from "convex/values";

export const DAY_MS = 1000 * 60 * 60 * 24;

export const getUserId = async (
  ctx: GenericMutationCtx<DataModel> | GenericQueryCtx<DataModel>,
) => {
  const user = await ctx.auth.getUserIdentity();
  if (user === null) {
    throw new ConvexError({ message: "Failed to authenticate" });
  }
  return user.subject;
};

export const getWeek = (base: Date) => {
  const dayIdx = base.getDay();
  const weekStart = base.setUTCHours(0, 0, 0, 0) - DAY_MS * dayIdx;
  return [2, 3, 4, 5, 6, 7, 8].map((day) => weekStart + DAY_MS * day);
};
