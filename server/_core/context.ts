import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";

// Local dev admin user - bypasses Manus OAuth entirely.
// For Railway deployment, restore: `import { sdk } from "./sdk"` and
// use `sdk.authenticateRequest(opts.req)` instead of the hardcoded user.
const LOCAL_DEV_ADMIN: User = {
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

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  // Always inject admin user for local development
  return {
    req: opts.req,
    res: opts.res,
    user: LOCAL_DEV_ADMIN,
  };
}
