import { describe, it, expect, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "../schema";
import { modules } from "../../test.setup";
import { api } from "../_generated/api";

const activity = {
  athleteId: "test-user",
  stravaAthleteId: 888,
  stravaActivityId: 888,
  sportType: "Run" as const,
  name: "Test",
  manual: false,
  distanceMeters: 1609,
  movingTimeS: 300,
  elapsedTimeS: 300,
  startDate: 9999,
  averageSpeedMPS: 5,
  maxSpeedMPS: 5,
};

describe("activities:upsert", () => {
  it("inserts activity if it doesn't exist", async () => {
    const t = convexTest(schema, modules);
    vi.stubEnv("STRAVA_VERIFY_TOKEN", "verify-token");

    const newActivityId = await t.mutation(api.strava.activities.upsert, {
      verifyToken: "verify-token",
      ...activity,
    });

    expect(newActivityId).not.toBeNull();

    const result = await t.run((ctx) => ctx.db.get(newActivityId!));
    expect(result).not.toBeNull();
    expect(result?._id).toBe(newActivityId);
  });

  it("updates activity if it exists", async () => {
    const t = convexTest(schema, modules);
    vi.stubEnv("STRAVA_VERIFY_TOKEN", "verify-token");
    const newActivityId = await t.run((ctx) => ctx.db.insert("activities", activity));

    await t.mutation(api.strava.activities.upsert, {
      verifyToken: "verify-token",
      ...activity,
      name: "Updated Activity",
    });

    expect(newActivityId).not.toBeNull();
    const result = await t.run((ctx) => ctx.db.get(newActivityId!));
    expect(result).not.toBeNull();
    expect(result?.name).toBe("Updated Activity");
  });
});

describe("activities:deleteActivity", () => {
  it("throws if activity doesn't exist", async () => {
    const t = convexTest(schema, modules);
    vi.stubEnv("STRAVA_VERIFY_TOKEN", "verify-token");
    const res = await t.mutation(api.strava.activities.deleteActivity, {
      stravaActivityId: 888,
      verifyToken: "verify-token",
    });

    expect(res).toBeNull();
  });

  it("removes activity if it exists", async () => {
    const t = convexTest(schema, modules);
    vi.stubEnv("STRAVA_VERIFY_TOKEN", "verify-token");
    const activityId = await t.run((ctx) => ctx.db.insert("activities", activity));

    await t.mutation(api.strava.activities.deleteActivity, {
      stravaActivityId: 888,
      verifyToken: "verify-token",
    });

    const res = await t.run((ctx) => ctx.db.get(activityId));
    expect(res).toBeNull();
  });
});
