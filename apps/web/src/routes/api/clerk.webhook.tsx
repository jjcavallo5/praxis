import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/clerk/webhook")({
  server: {
    handlers: {
      POST: () => Response.json({ success: true, message: "Hello!" }),
    },
  },
});
