import type { IContext } from "@microsoft/power-apps/app";

/**
 * Power Apps SDK auth — automatic via host context.
 * No MSAL, no tokens, no popup. The Power Apps host handles everything.
 *
 * NOTE: We only import getContext dynamically when inside a Power Apps host,
 * to avoid SDK initialization in dev/offline environments.
 */

let cachedContext: IContext | null = null;

/**
 * Returns true if we're running inside a Power Apps code app host.
 * Detects by checking for Power Apps global context indicator.
 */
function isInPowerAppsHost(): boolean {
  const host = window.location.hostname.toLowerCase();
  if (host.endsWith('powerapps.com') || host.includes('powerplatformusercontent.com')) {
    return true;
  }
  // Detect pac code run: the SDK injects __PowerAppsEnvironment__ on the window
  // or we can check if we're iframed inside a Power Apps player.
  try {
    if (window.parent !== window && window.parent.location.hostname.endsWith('powerapps.com')) {
      return true;
    }
  } catch {
    // Cross-origin frame — likely inside Power Apps player iframe
    return true;
  }
  return false;
}

/**
 * Get the Power Apps runtime context.
 * In Power Apps host: uses SDK context.
 * In dev/offline mode: returns mock context (SDK never imported).
 */
export async function getAppContext(): Promise<IContext> {
  if (cachedContext) return cachedContext;

  if (isInPowerAppsHost()) {
    try {
      // Only import SDK when we know we're in Power Apps
      const { getContext } = await import("@microsoft/power-apps/app");
      cachedContext = await getContext();
      return cachedContext;
    } catch (e) {
      throw new Error(`Failed to initialize Power Apps context: ${String(e)}`);
    }
  }

  // Dev/offline/demo mode: return mock context (never initialize SDK)
  return {
    app: {
      appId: "demo-app",
      appSettings: {},
      environmentId: "demo-env",
      queryParams: {},
    },
    host: {
      sessionId: "demo-session",
    },
    user: {
      objectId: "demo-user-id",
      userPrincipalName: "demo@contoso.com",
      tenantId: "demo-tenant",
      fullName: "Demo User",
    },
  };
}

/**
 * Get current user info from Power Apps context.
 */
export async function getCurrentUser() {
  const ctx = await getAppContext();
  return ctx.user;
}

/**
 * Placeholder for API compatibility.
 * In Power Apps SDK, auth is handled entirely by the host.
 */
export async function signIn() {
  // Power Apps handles auth in host. Outside host this resolves demo user.
  return getCurrentUser();
}

/**
 * No-op in Power Apps — host manages sign-in state.
 */
export async function signOut(): Promise<void> {
  // Power Apps host owns sign-out lifecycle.
}

/**
 * Get current user account (compatibility layer).
 */
export async function getActiveAccount() {
  try {
    return await getCurrentUser();
  } catch {
    return null;
  }
}

export function isPowerAppsRuntime(): boolean {
  return isInPowerAppsHost();
}

export function getRuntimeLabel(): 'powerapps' | 'demo' {
  return isInPowerAppsHost() ? 'powerapps' : 'demo';
}
