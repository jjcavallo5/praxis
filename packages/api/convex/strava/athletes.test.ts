import { describe, it, expect, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "../schema";
import { modules } from "../../test.setup";
import { api } from "../_generated/api";

describe("athletes:register", () => {
  it("rejects on server token mismatch", async () => {
    const t = convexTest(schema, modules);
    await expect(() =>
      t.mutation(api.strava.athletes.register, {
        stravaAthleteId: "888",
        clerkUserId: "test-user",
        verifyToken: "no-match",
      }),
    ).rejects.toThrow("Unauthorized");
  });

  it("returns existing user, if exists", async () => {
    const t = convexTest(schema, modules);
    vi.stubEnv("STRAVA_VERIFY_TOKEN", "verify-token");
    const conn = { stravaAthleteId: "888", clerkUserId: "test-user" };
    const newUID = await t.run((ctx) => ctx.db.insert("stravaConnections", conn));
    const newUser = await t.run((ctx) => ctx.db.get(newUID));
    await t.mutation(api.strava.athletes.register, {
      stravaAthleteId: "888",
      clerkUserId: "test-user",
      verifyToken: "verify-token",
    });

    const entries = await t.run((ctx) => ctx.db.query("stravaConnections").collect());
    expect(entries.length).toBe(1);
    expect(entries[0]).toStrictEqual(newUser);
  });

  it("creates the new user if it doesn't exist", async () => {
    const t = convexTest(schema, modules);
    vi.stubEnv("STRAVA_VERIFY_TOKEN", "verify-token");

    const newUID = await t.mutation(api.strava.athletes.register, {
      stravaAthleteId: "888",
      clerkUserId: "test-user",
      verifyToken: "verify-token",
    });

    expect(newUID).not.toBeNull();
  });
});
