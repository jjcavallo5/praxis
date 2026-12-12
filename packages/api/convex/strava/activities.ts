import { v, ConvexError } from "convex/values";
import { action } from "../_generated/server";
import { getStravaAccessToken } from "./utils";
import { z } from "zod";

const SportTypeSchema = z.enum([
  "AlpineSki",
  "BackcountrySki",
  "Badminton",
  "Basketball",
  "Canoeing",
  "Cricket",
  "Crossfit",
  "Dance",
  "EBikeRide",
  "Elliptical",
  "EMountainBikeRide",
  "Golf",
  "GravelRide",
  "Handcycle",
  "HighIntensityIntervalTraining",
  "Hike",
  "IceSkate",
  "InlineSkate",
  "Kayaking",
  "Kitesurf",
  "MountainBikeRide",
  "NordicSki",
  "Padel",
  "PhysicalTherapy",
  "Pickleball",
  "Pilates",
  "Racquetball",
  "Ride",
  "RockClimbing",
  "RollerSki",
  "Rowing",
  "Run",
  "Sail",
  "Skateboard",
  "Snowboard",
  "Snowshoe",
  "Soccer",
  "Squash",
  "StairStepper",
  "StandUpPaddling",
  "Surfing",
  "Swim",
  "TableTennis",
  "Tennis",
  "TrailRun",
  "Velomobile",
  "VirtualRide",
  "VirtualRow",
  "VirtualRun",
  "Volleyball",
  "Walk",
  "WeightTraining",
  "Wheelchair",
  "Windsurf",
  "Workout",
  "Yoga",
]);

const ActivitySchema = z.object({
  id: z.number(),
  external_id: z.string().optional(),
  upload_id: z.number().optional(),
  name: z.string(),
  distance: z.number().optional(),
  moving_time: z.number().optional(),
  elapsed_time: z.number().optional(),
  total_elevation_gain: z.number().optional(),
  elev_high: z.number().optional(),
  elev_low: z.number().optional(),
  sport_type: SportTypeSchema,
  start_date: z.coerce.date().transform((date) => date.getTime()),
  start_date_local: z.coerce.date().transform((date) => date.getTime()),
  timezone: z.string(),
  map: z
    .object({
      id: z.string(),
      polyline: z.string().optional(),
      summary_polyline: z.string().optional(),
    })
    .optional(),
  tags: z.array(z.string()).optional(),
  manual: z.boolean(),
  average_speed: z.number().optional(),
  max_speed: z.number().optional(),
  kilojoules: z.number().optional(),
  average_watts: z.number().optional(),
  max_watts: z.number().optional(),
  weighted_average_watts: z.number().optional(),
});

export const list = action({
  args: { before_s: v.number(), after_s: v.number(), page: v.number() },
  handler: async (ctx, args) => {
    const token = await getStravaAccessToken(ctx);

    const resp = await fetch(
      `https://www.strava.com/api/v3/athlete/activities?before=${args.before_s}&after=${args.after_s}&page=${args.page}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );

    if (!resp.ok) {
      const error = await resp.text();
      throw new ConvexError({ message: `[STRAVA]: Failed to list activities: ${error}` });
    }

    return z.array(ActivitySchema).parse(await resp.json());
  },
});
