import type { GenericQueryCtx, GenericMutationCtx } from "convex/server";
import type { DataModel } from "./_generated/dataModel";
import { ConvexError } from "convex/values";

export const getUserId = async (
  ctx: GenericMutationCtx<DataModel> | GenericQueryCtx<DataModel>,
) => {
  const user = await ctx.auth.getUserIdentity();
  if (user === null) {
    throw new ConvexError({ message: "Failed to authenticate" });
  }
  return user.subject;
};

export const serverVerification = async (verifyToken: string) => {
  if (verifyToken !== process.env.STRAVA_VERIFY_TOKEN)
    throw new ConvexError({ message: "Unauthorized" });
};
