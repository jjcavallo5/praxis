import { ConvexError } from "convex/values";
import type { ActionCtx, MutationCtx, QueryCtx } from "../_generated/server";
import { createClerkClient } from "@clerk/backend";

type Ctx = ActionCtx | MutationCtx | QueryCtx;

export const getStravaAccessToken = async (ctx: Ctx) => {
  const user = await ctx.auth.getUserIdentity();
  if (!user) throw new ConvexError({ message: "Unauthorized" });
  const client = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
  const response = await client.users.getUserOauthAccessToken(user.subject, "custom_strava");
  const token = response.data[0]?.token;
  if (!token) throw new ConvexError({ message: "Failed to fetch oauth token" });
  return token;
};
