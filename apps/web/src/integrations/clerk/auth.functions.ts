import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { clerkClient, auth } from "@clerk/tanstack-react-start/server";

export const authStateFnImpl = async () => {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated) throw new Error("Unauthorized");
  const user = await clerkClient().users.getUser(userId);
  return { firstName: user.firstName, lastName: user.lastName, lastSignedIn: user.lastSignInAt };
};

export const authStateFn = createServerFn({ method: "GET" }).handler(authStateFnImpl);

export const getAccessToken = createServerOnlyFn(async () => {
  const client = clerkClient();
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const response = await client.users.getUserOauthAccessToken(userId, "custom_strava");
  const token = response.data[0]?.token;

  if (!token) throw new Error("Failed to fetch oauth token");

  return token;
});
