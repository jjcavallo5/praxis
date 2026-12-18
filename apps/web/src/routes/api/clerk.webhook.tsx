import { createFileRoute } from "@tanstack/react-router";
import type { WebhookEvent } from "@clerk/backend/webhooks";
import { verifyWebhook } from "@clerk/backend/webhooks";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@praxis/api";

const handler = async (event: WebhookEvent) => {
  if (event.type === "user.created") {
    const stravaAthleteId = event.data.external_accounts[0]?.provider_user_id;
    const clerkUserId = event.data.id;
    if (stravaAthleteId) {
      const client = new ConvexHttpClient(import.meta.env.VITE_CONVEX_URL!);
      await client.mutation(api.strava.athletes.register, {
        stravaAthleteId,
        clerkUserId,
      });
    }
  }
};

export const Route = createFileRoute("/api/clerk/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const event = await verifyWebhook(request);
        handler(event); // Fire and forget
        return new Response("Success", { status: 200 });
      },
    },
  },
});
