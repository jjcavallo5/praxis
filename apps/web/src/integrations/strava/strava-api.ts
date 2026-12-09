import { createServerFn } from "@tanstack/react-start";
import { getAccessToken } from "@/integrations/clerk/auth.functions";
import { z } from "zod";

const StravaProfileResponseSchema = z.object({
  bio: z.string(),
  city: z.string(),
  country: z.string(),
  created_at: z.coerce.date(),
  firstname: z.string(),
  id: z.number(),
  lastname: z.string(),
  premium: z.boolean(),
  profile: z.string(),
  profile_medium: z.string(),
  sex: z.enum(["M", "F"]),
  state: z.string(),
  updated_at: z.coerce.date(),
  username: z.string(),
});

export const getStravaProfileServerFnImpl = async () => {
  const token = await getAccessToken();
  const resp = await fetch("https://www.strava.com/api/v3/athlete", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const body = await resp.json();
  if (!resp.ok) throw Error(`[STRAVA]: Failed to get profile: ${body}`);

  return StravaProfileResponseSchema.parse(body);
};

export const getStravaProfileServerFn = createServerFn({ method: "GET" }).handler(
  getStravaProfileServerFnImpl,
);
