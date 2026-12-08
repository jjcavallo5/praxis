import { describe, it, expect } from "vite-plus/test";
import { convexTest } from "convex-test";
import schema from "./schema";
import { api } from "./_generated/api";
import { modules } from "../test.setup";
import { getUserId } from "./utils";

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
