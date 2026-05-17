import type { Express } from "express";

/**
 * OAuth routes are disabled for local development.
 * For Railway deployment, restore the Manus OAuth callback handler.
 */
export function registerOAuthRoutes(app: Express) {
  // No-op: OAuth is bypassed in local dev mode
  app.get("/api/oauth/callback", (_req, res) => {
    res.redirect(302, "/");
  });
}
