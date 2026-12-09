import { z } from "zod";
import { getStravaAccessToken } from "./utils";
import { action } from "../_generated/server";
import { ConvexError } from "convex/values";

const StravaProfileResponseSchema = z.object({
  bio: z.string(),
  city: z.string(),
  country: z.string(),
  created_at: z.coerce.date().transform((date) => date.getTime()),
  firstname: z.string(),
  id: z.number(),
  lastname: z.string(),
  premium: z.boolean(),
  profile: z.string(),
  profile_medium: z.string(),
  sex: z.enum(["M", "F"]),
  state: z.string(),
  updated_at: z.coerce.date().transform((date) => date.getTime()),
  username: z.string(),
});

export const get = action({
  handler: async (ctx) => {
    const token = await getStravaAccessToken(ctx);
    const resp = await fetch("https://www.strava.com/api/v3/athlete", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!resp.ok) {
      const error = await resp.text();
      throw new ConvexError({ message: `[STRAVA]: Failed to get profile: ${error}` });
    }

    const body = await resp.json();
    return StravaProfileResponseSchema.parse(body);
  },
});
