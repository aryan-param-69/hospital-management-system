/**
 * Local development auth hook — bypasses Manus OAuth entirely.
 * Always returns an authenticated admin user with loading: false.
 * No API calls, no redirects, no session cookies.
 *
 * For Railway deployment, restore the real useAuth that calls
 * the auth.me tRPC endpoint and handles session state.
 */
export function useAuth() {
  return {
    user: {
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
    },
    loading: false,
    error: null,
    isAuthenticated: true,
    refresh: async () => {},
    logout: async () => {},
  };
}