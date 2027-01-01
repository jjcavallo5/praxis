import { describe, it, expect } from "vite-plus/test";
import { convexTest } from "convex-test";
import schema from "./schema";
import { api } from "./_generated/api";
import { modules } from "../test.setup";
import { serializeDate, type Id } from "..";

describe("prescribedWorkout:create", () => {
  it("creates workout by default", async () => {
    const t = convexTest(schema, modules);
    const withAuth = t.withIdentity({ subject: "test-user" });

    const activityId = await withAuth.mutation(api.prescribedWorkout.create, {
      serializedDate: serializeDate(new Date(2027, 0, 0, 1)),
    });
    const activity = await t.run((ctx) => ctx.db.get(activityId));

    expect(activity).not.toBeNull();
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

  it("throws if not workout doesn't exist", async () => {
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

    await expect(() =>
      withAuth.query(api.prescribedWorkout.get, {
        workoutId: "test" as Id<"prescribedWorkout">,
      }),
    ).rejects.toThrow();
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
