/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as prescribedWorkout from "../prescribedWorkout.js";
import type * as strava_activities from "../strava/activities.js";
import type * as strava_athletes from "../strava/athletes.js";
import type * as strava_profile from "../strava/profile.js";
import type * as strava_utils from "../strava/utils.js";
import type * as users from "../users.js";
import type * as utils from "../utils.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  prescribedWorkout: typeof prescribedWorkout;
  "strava/activities": typeof strava_activities;
  "strava/athletes": typeof strava_athletes;
  "strava/profile": typeof strava_profile;
  "strava/utils": typeof strava_utils;
  users: typeof users;
  utils: typeof utils;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
