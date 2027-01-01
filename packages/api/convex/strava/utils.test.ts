import { getStravaAccessToken } from "./utils";
import { createClerkClient } from "@clerk/backend";
import { convexTest } from "convex-test";
import { vi, describe, it, expect } from "vitest";
import schema from "../schema";
import { modules } from "../../test.setup";

vi.mock(import("@clerk/backend"), async (importOriginal) => ({
  ...(await importOriginal()),
  createClerkClient: vi.fn(),
}));

describe("getStravaAccessToken", () => {
  it("throws if no user id", async () => {
    const t = convexTest(schema, modules);
    await expect(() => t.run((ctx) => getStravaAccessToken(ctx))).rejects.toThrow("Unauthorized");
  });

  it("throws if no oauth token returned", async () => {
    const mockOauthFn = vi.fn().mockReturnValue({ data: [] });
    const mockFn = vi.mocked(createClerkClient).mockReturnValueOnce({
      users: { getUserOauthAccessToken: mockOauthFn },
    } as unknown as ReturnType<typeof createClerkClient>);
    vi.stubEnv("CLERK_SECRET_KEY", "clerk-secret");

    const t = convexTest(schema, modules);
    const withAuth = t.withIdentity({ subject: "test-user" });

    await expect(() => withAuth.run((ctx) => getStravaAccessToken(ctx))).rejects.toThrow(
      "Failed to fetch oauth token",
    );
    expect(mockFn).toHaveBeenCalledWith({ secretKey: "clerk-secret" });
  });

  it("throws if no oauth token returned", async () => {
    const token = "test-token";
    const mockOauthFn = vi.fn().mockReturnValue({ data: [{ token }] });
    const mockFn = vi.mocked(createClerkClient).mockReturnValueOnce({
      users: { getUserOauthAccessToken: mockOauthFn },
    } as unknown as ReturnType<typeof createClerkClient>);
    vi.stubEnv("CLERK_SECRET_KEY", "clerk-secret");

    const t = convexTest(schema, modules);
    const withAuth = t.withIdentity({ subject: "test-user" });
    const result = await withAuth.run((ctx) => getStravaAccessToken(ctx));

    expect(result).toBe(token);
    expect(mockFn).toHaveBeenCalledWith({ secretKey: "clerk-secret" });
  });
});
