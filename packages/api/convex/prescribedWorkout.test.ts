import { describe, it, expect } from "vite-plus/test";
import { convexTest } from "convex-test";
import schema from "./schema";
import { api } from "./_generated/api";
import { modules } from "../test.setup";

describe("listForDate", () => {
  it("returns the user id if they are logged in", async () => {
    const t = convexTest(schema, modules);
    const athleteId = "test-user";
    const asAuthedUser = t.withIdentity({ subject: athleteId });
    const now = Date.now();

    t.run(async (ctx) => {
      const blockId = await ctx.db.insert("distanceBasedWorkoutBlock", {
        distanceMiles: 1.0,
        paceFastEndSecondsPerMile: 420,
        paceSlowEndSecondsPerMile: 480,
        effort: "easy",
      });

      return ctx.db.insert("prescribedWorkout", {
        athleteId,
        dateUtc: now,
        timeOfDay: "morning",
        workoutBlocks: [blockId],
      });
    });

    const res = await asAuthedUser.query(api.prescribedWorkout.listForDate, { dateUtc: now });

    expect(res.length).toBe(1);
    expect(res[0]?.athleteId).toBe(athleteId);
  });
});
