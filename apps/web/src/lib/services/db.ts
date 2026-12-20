import { Effect, Context, Layer, Data } from "effect";
import { ConvexHttpClient } from "convex/browser";
import type { FunctionArgs, FunctionReference, FunctionReturnType } from "convex/server";

export class QueryError extends Data.TaggedError("QueryError")<{ cause: unknown }> {}
export class MutationError extends Data.TaggedError("MutationError")<{ cause: unknown }> {}

type ConvexDatabaseService = {
  readonly query: <TQuery extends FunctionReference<"query">>(
    func: TQuery,
    args: FunctionArgs<TQuery>,
    token?: string,
  ) => Effect.Effect<FunctionReturnType<TQuery>, QueryError>;

  readonly mutation: <TMutate extends FunctionReference<"mutation">>(
    func: TMutate,
    args: FunctionArgs<TMutate>,
    token?: string,
  ) => Effect.Effect<FunctionReturnType<TMutate>, MutationError>;
};

export class ConvexDatabase extends Context.Service<ConvexDatabase, ConvexDatabaseService>()(
  "ConvexDatabase",
) {}

const createClient = (token?: string) => {
  const client = new ConvexHttpClient(import.meta.env.VITE_CONVEX_URL!);
  if (token) client.setAuth(token);
  return client;
};

export const ConvexDatabaseLive = Layer.succeed(ConvexDatabase, {
  query: (func, args, token) =>
    Effect.tryPromise({
      try: () => createClient(token).query(func, args),
      catch: (cause) => new QueryError({ cause }),
    }),
  mutation: (func, args, token) =>
    Effect.tryPromise({
      try: () => createClient(token).mutation(func, args),
      catch: (cause) => new MutationError({ cause }),
    }),
});
