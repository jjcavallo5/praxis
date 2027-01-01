import { describe, it, expect, vi } from "vite-plus/test";
import { convexTest } from "convex-test";
import schema from "./schema";
import { modules } from "../test.setup";
import { getUserId, groupByDay, matchWorkoutToActivity, serverVerification } from "./utils";
import type { Doc, Id } from "./_generated/dataModel";
import { serializeDate } from "..";

describe("getUserId", () => {
  it("throws an error if the user isn't logged in", async () => {
    const t = convexTest(schema, modules);
    await expect(() => t.run((ctx) => getUserId(ctx))).rejects.toThrow("Failed to authenticate");
  });

  it("returns the user id if they are logged in", async () => {
    const t = convexTest(schema, modules);
    const asAuthedUser = t.withIdentity({ subject: "test-user" });
    await expect(asAuthedUser.run((ctx) => getUserId(ctx))).resolves.toBe("test-user");
  });
});

describe("serverVerification", () => {
  it("throws if the tokens don't match", () => {
    vi.stubEnv("STRAVA_VERIFY_TOKEN", "test-token");
    expect(() => serverVerification("not-the-same")).toThrow("Unauthorized");
  });

  it("does nothing if tokens match", () => {
    vi.stubEnv("STRAVA_VERIFY_TOKEN", "test-token");
    expect(() => serverVerification("test-token")).not.toThrow("Unauthorized");
  });
});

describe("groupByDay", () => {
  it("groups objects by UTC day", () => {
    const morning = { dateMs: Date.UTC(2026, 0, 1, 9) };
    const evening = { dateMs: Date.UTC(2026, 0, 1, 23) };
    const nextDay = { dateMs: Date.UTC(2026, 0, 2) };

    expect(groupByDay([morning, nextDay, evening])).toEqual([[morning, evening], [nextDay]]);
  });
});

describe("matchWorkoutToActivity", () => {
  const sharedWktFields = {
    _id: "test" as Id<"prescribedWorkout">,
    _creationTime: 99999,
    athleteId: "test-athlete",
    serializedDate: serializeDate(new Date(0, 1, 1, 1)),
    workoutBlocks: [],
    notes: "notes",
  };

  const wktA: Doc<"prescribedWorkout"> = {
    ...sharedWktFields,
    totalDistanceMeters: 1600,
  };

  const wktB: Doc<"prescribedWorkout"> = {
    ...sharedWktFields,
    totalTimeSeconds: 350,
  };

  const sharedActivityFields = {
    _id: "test" as Id<"activities">,
    _creationTime: 99999,
    athleteId: "test-athlete",
    stravaAthleteId: 999,
    stravaActivityId: 999,
    sportType: "Run" as const,
    manual: false,
    name: "test",
    elapsedTimeS: 300,
    startDate: 999,
    averageSpeedMPS: 6,
    maxSpeedMPS: 6,
  };

  const activityA: Doc<"activities"> = {
    ...sharedActivityFields,
    distanceMeters: 1609,
    movingTimeS: 300,
  };

  const activityB: Doc<"activities"> = {
    ...sharedActivityFields,
    distanceMeters: 1600,
    movingTimeS: 350,
  };

  it("returns undefined if the activity list is empty", () => {
    const res = matchWorkoutToActivity({ workout: wktA, activities: [] });
    expect(res).toBe(undefined);
  });

  it("matches based on distance first", () => {
    const res = matchWorkoutToActivity({ workout: wktA, activities: [activityA, activityB] });
    expect(res).toBe(activityA);
  });

  it("matches for time-based workouts", () => {
    const res = matchWorkoutToActivity({ workout: wktB, activities: [activityA, activityB] });
    expect(res).toBe(activityB);
  });

  it("Returns the first activity if no determination can be made", () => {
    const res = matchWorkoutToActivity({
      workout: sharedWktFields,
      activities: [activityA, activityB],
    });
    expect(res).toBe(activityA);
  });
});
