import { describe, it, expect, vi } from "vite-plus/test";
import { convexTest } from "convex-test";
import schema from "./schema";
import { modules } from "../test.setup";
import { getUserId, serverVerification } from "./utils";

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
