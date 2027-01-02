import { describe, it, expect } from "vite-plus/test";
import { convexTest } from "convex-test";
import schema from "./schema";
import { api } from "./_generated/api";
import { modules } from "../test.setup";
import { serializeDate } from "..";

describe("prescribedWorkout:create", () => {
  it("creates workout by default", async () => {
    const t = convexTest(schema, modules);
    const withAuth = t.withIdentity({ subject: "test-user" });

    const activityId = await withAuth.mutation(api.prescribedWorkout.create, {
      serializedDate: serializeDate(new Date(2027, 0, 0, 1)),
    });
    const activity = await t.run((ctx) => ctx.db.get(activityId));

    expect(activity).toMatchObject({ notes: "", workoutBlocks: [] });
  });

  it("stores the scheduled time, distance, duration and notes", async () => {
    const t = convexTest(schema, modules);
    const withAuth = t.withIdentity({ subject: "test-user" });
    const fields = {
      serializedDate: "01/01/2027",
      timeOfDay: "morning" as const,
      totalDistanceMeters: 5000,
      totalTimeSeconds: 1500,
      notes: "Easy run",
    };

    const workoutId = await withAuth.mutation(api.prescribedWorkout.create, fields);
    expect(await t.run((ctx) => ctx.db.get(workoutId))).toMatchObject(fields);
  });
});

describe("prescribedWorkout:get", () => {
  it("throws if not authorized", async () => {
    const t = convexTest(schema, modules);
    const workoutId = await t.run((ctx) =>
      ctx.db.insert("prescribedWorkout", {
        athleteId: "test",
        serializedDate: "01/01/2027",
        notes: "",
        workoutBlocks: [],
      }),
    );

    await expect(() => t.query(api.prescribedWorkout.get, { workoutId })).rejects.toThrow(
      "Failed to authenticate",
    );
  });

  it("throws if the workout doesn't exist", async () => {
    const t = convexTest(schema, modules);
    const withAuth = t.withIdentity({ subject: "test-user" });
    const workoutId = await t.run((ctx) =>
      ctx.db.insert("prescribedWorkout", {
        athleteId: "test",
        serializedDate: "01/01/2027",
        notes: "",
        workoutBlocks: [],
      }),
    );
    await t.run((ctx) => ctx.db.delete(workoutId));

    await expect(withAuth.query(api.prescribedWorkout.get, { workoutId })).rejects.toThrow(
      `Failed to find workout with id ${workoutId}`,
    );
  });

  it("throws if activity doesn't belong to athlete", async () => {
    const t = convexTest(schema, modules);
    const otherAuth = t.withIdentity({ subject: "fake-user" });
    const workoutId = await otherAuth.mutation(api.prescribedWorkout.create, {
      serializedDate: serializeDate(new Date(2027, 0, 0, 1)),
    });

    const withAuth = t.withIdentity({ subject: "test-user" });
    await expect(() => withAuth.query(api.prescribedWorkout.get, { workoutId })).rejects.toThrow(
      "You are not authorized to view this workout",
    );
  });

  it("returns activity in happy path", async () => {
    const t = convexTest(schema, modules);
    const withAuth = t.withIdentity({ subject: "test-user" });
    const workoutId = await withAuth.mutation(api.prescribedWorkout.create, {
      serializedDate: serializeDate(new Date(2027, 0, 0, 1)),
    });

    const res = await withAuth.query(api.prescribedWorkout.get, { workoutId });

    expect(res._id).toBe(workoutId);
  });
});

describe("listForDate", () => {
  it("returns workouts with their blocks resolved in order", async () => {
    const t = convexTest(schema, modules);
    const athleteId = "test-user";
    const asAuthedUser = t.withIdentity({ subject: athleteId });
    const serializedDate = "01/01/2026";

    const blocks = await t.run(async (ctx) => {
      const blockId = await ctx.db.insert("distanceBasedWorkoutBlock", {
        distanceMeters: 1609.344,
        paceFastEndSecondsPerMile: 420,
        paceSlowEndSecondsPerMile: 480,
        effort: "easy",
      });
      const timeBlockId = await ctx.db.insert("timeBasedWorkoutBlock", {
        timeSeconds: 300,
        effort: "recovery",
      });

      await ctx.db.insert("prescribedWorkout", {
        athleteId,
        serializedDate,
        timeOfDay: "morning",
        workoutBlocks: [blockId, timeBlockId],
        notes: "",
      });

      await ctx.db.insert("prescribedWorkout", {
        athleteId: "another-user",
        serializedDate,
        workoutBlocks: [blockId],
        notes: "",
      });
      await ctx.db.insert("prescribedWorkout", {
        athleteId,
        serializedDate: "01/02/2026",
        workoutBlocks: [blockId],
        notes: "",
      });

      return Promise.all([ctx.db.get(blockId), ctx.db.get(timeBlockId)]);
    });

    const res = await asAuthedUser.query(api.prescribedWorkout.listForDate, { serializedDate });

    expect(res.length).toBe(1);
    expect(res[0]?.athleteId).toBe(athleteId);
    expect(res[0]?.workoutBlocks).toEqual(blocks);
  });

  it("returns an empty list when there are no matching workouts", async () => {
    const t = convexTest(schema, modules);
    const asAuthedUser = t.withIdentity({ subject: "test-user" });

    expect(
      await asAuthedUser.query(api.prescribedWorkout.listForDate, { serializedDate: "01/01/2026" }),
    ).toEqual([]);
  });
});

describe("prescribedWorkout:listForWeek", () => {
  it("returns a list of length 7", async () => {
    const t = convexTest(schema, modules);
    const withAuth = t.withIdentity({ subject: "test-user" });
    const serializedDate = serializeDate(new Date(2027, 0, 0, 1));
    const resp = await withAuth.query(api.prescribedWorkout.listForWeek, { serializedDate });
    expect(resp.length).toBe(7);
  });
});

describe("prescribedWorkout:findMatchingActivity", () => {
  const sharedWktFields = {
    athleteId: "test-athlete",
    serializedDate: serializeDate(new Date(2027, 0, 0, 1)),
    workoutBlocks: [],
    notes: "notes",
  };

  const wktA = {
    ...sharedWktFields,
    totalDistanceMeters: 1600,
  };

  const sharedActivityFields = {
    athleteId: "test-athlete",
    stravaAthleteId: 999,
    stravaActivityId: 999,
    sportType: "Run" as const,
    manual: false,
    name: "test",
    elapsedTimeS: 300,
    startDate: new Date(2027, 0, 0, 1).getTime(),
    averageSpeedMPS: 6,
    maxSpeedMPS: 6,
  };

  const activityA = {
    ...sharedActivityFields,
    distanceMeters: 1609,
    movingTimeS: 300,
  };

  const activityB = {
    ...sharedActivityFields,
    distanceMeters: 1600,
    movingTimeS: 350,
  };

  it("throws if the workout doesn't exist", async () => {
    const t = convexTest(schema, modules);
    const workoutId = await t.run((ctx) => ctx.db.insert("prescribedWorkout", wktA));
    await t.run((ctx) => ctx.db.delete(workoutId));

    const withAuth = t.withIdentity({ subject: "test-athlete" });
    await expect(() =>
      withAuth.query(api.prescribedWorkout.findMatchingActivity, { workoutId }),
    ).rejects.toThrow();
  });

  it("matches based on distance first", async () => {
    const t = convexTest(schema, modules);
    const workoutId = await t.run((ctx) => ctx.db.insert("prescribedWorkout", wktA));
    const [actAid] = await Promise.all([
      t.run((ctx) => ctx.db.insert("activities", activityA)),
      t.run((ctx) => ctx.db.insert("activities", activityB)),
    ]);
    const withAuth = t.withIdentity({ subject: "test-athlete" });

    const res = await withAuth.query(api.prescribedWorkout.findMatchingActivity, { workoutId });
    expect(res?._id).toBe(actAid);
  });
});
