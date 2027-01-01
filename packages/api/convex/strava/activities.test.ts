import { describe, it, expect, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "../schema";
import { modules } from "../../test.setup";
import { api } from "../_generated/api";
import { serializeDate } from "../..";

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

describe("activities:listForWeek", () => {
  it("returns all activities for a week", async () => {
    const date1 = Date.UTC(2027, 0, 0, 1);
    const date2 = Date.UTC(2027, 0, 1, 1);
    const date3 = Date.UTC(2027, 1, 1, 1);
    const date4 = Date.UTC(2027, 0, 1, 4);

    const a1 = { ...activity, startDate: date1 };
    const a2 = { ...activity, startDate: date2 };
    const a3 = { ...activity, startDate: date3 };
    const a4 = { ...activity, startDate: date4 };

    const t = convexTest(schema, modules);
    await Promise.all([
      t.run((ctx) => ctx.db.insert("activities", a1)),
      t.run((ctx) => ctx.db.insert("activities", a2)),
      t.run((ctx) => ctx.db.insert("activities", a3)),
      t.run((ctx) => ctx.db.insert("activities", a4)),
    ]);

    const withAuth = t.withIdentity({ subject: "test-user" });
    const activities = await withAuth.query(api.strava.activities.listForWeek, {
      serializedDate: serializeDate(new Date(date1)),
    });

    expect(activities.length).toBe(2);
    expect(activities[0]?.length).toBe(1);
    expect(activities[1]?.length).toBe(2);
  });

  it("includes Monday through Sunday when queried on Sunday", async () => {
    const monday = new Date(2026, 11, 28).getTime();
    const nextMonday = new Date(2027, 0, 4).getTime();
    const sundayEnd = nextMonday - 1;
    const t = convexTest(schema, modules);
    await t.run(async (ctx) => {
      for (const startDate of [monday - 1, monday, sundayEnd, nextMonday]) {
        await ctx.db.insert("activities", { ...activity, startDate });
      }
    });

    const withAuth = t.withIdentity({ subject: "test-user" });
    const activities = await withAuth.query(api.strava.activities.listForWeek, {
      serializedDate: "01/03/2027",
    });

    expect(activities.flat().map((a) => a.startDate)).toEqual([
      monday,
      sundayEnd,
    ]);
  });
});

describe("activities:listForDate", () => {
  it("returns all activities for a day", async () => {
    const date1 = Date.UTC(2027, 0, 0, 1);
    const date2 = Date.UTC(2027, 0, 1, 1);
    const date3 = Date.UTC(2027, 1, 1, 1);
    const date4 = Date.UTC(2027, 0, 1, 4);

    const a1 = { ...activity, startDate: date1 };
    const a2 = { ...activity, startDate: date2 };
    const a3 = { ...activity, startDate: date3 };
    const a4 = { ...activity, startDate: date4 };

    const t = convexTest(schema, modules);
    const [_1, a2id, _3, a4id] = await Promise.all([
      t.run((ctx) => ctx.db.insert("activities", a1)),
      t.run((ctx) => ctx.db.insert("activities", a2)),
      t.run((ctx) => ctx.db.insert("activities", a3)),
      t.run((ctx) => ctx.db.insert("activities", a4)),
    ]);

    const withAuth = t.withIdentity({ subject: "test-user" });
    const activities = await withAuth.query(api.strava.activities.listForDate, {
      serializedDate: serializeDate(new Date(date2)),
    });

    expect(activities.length).toBe(2);
    expect(activities.map((a) => a._id)).toStrictEqual([a2id, a4id]);
  });
});
