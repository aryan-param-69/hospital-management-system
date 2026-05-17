import type { Request } from "express";
import type { User } from "../../drizzle/schema";

/**
 * Manus SDK stub for local development.
 * All auth methods are bypassed — a hardcoded admin user is returned.
 * For Railway deployment, restore the full OAuthService + SDKServer implementation.
 */

export type SessionPayload = {
  openId: string;
  appId: string;
  name: string;
};

/** Result of `sdk.authenticateRequest`. */
export type AuthenticatedUser = User & {
  taskUid?: string;
  isCron?: boolean;
};

const LOCAL_DEV_ADMIN: AuthenticatedUser = {
  id: 1,
  openId: "local-dev-admin",
  name: "Admin User",
  email: "admin@hospital.local",
  phone: null,
  loginMethod: null,
  role: "Admin",
  departmentId: null,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

class SDKServer {
  async exchangeCodeForToken(_code: string, _state: string) {
    return { accessToken: "local-dev-token" };
  }

  async getUserInfo(_accessToken: string) {
    return {
      openId: LOCAL_DEV_ADMIN.openId,
      name: LOCAL_DEV_ADMIN.name,
      email: LOCAL_DEV_ADMIN.email,
      platform: null,
      loginMethod: null,
    };
  }

  async createSessionToken(_openId: string, _options?: any): Promise<string> {
    return "local-dev-session-token";
  }

  async verifySession(
    _cookieValue: string | undefined | null
  ): Promise<SessionPayload | null> {
    return {
      openId: LOCAL_DEV_ADMIN.openId,
      appId: "local-dev",
      name: LOCAL_DEV_ADMIN.name!,
    };
  }

  async authenticateRequest(_req: Request): Promise<AuthenticatedUser> {
    return LOCAL_DEV_ADMIN;
  }
}

export const sdk = new SDKServer();
