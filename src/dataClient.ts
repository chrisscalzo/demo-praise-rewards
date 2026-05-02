import type { Praise, Reward, SystemUser, CreatePraiseInput } from './dataverse';
import * as dv from './dataverse';
import { isPowerAppsRuntime } from './auth';
import {
  DEMO_PRAISE,
  DEMO_REWARDS,
  DEMO_USERS,
  ME_ID,
  isOffline,
  userName as demoUserName,
} from './demoData';

/**
 * Thin facade that swaps between live Dataverse and the in-memory demo
 * dataset based on whether VITE_CLIENT_ID is configured.
 */

let praiseStore: Praise[] = [...DEMO_PRAISE];

let liveEnabled = isPowerAppsRuntime();

// ─── User name cache ──────────────────────────────────────────
const userNameCache = new Map<string, string>();
let cachePopulated = false;

/** Populate user name cache from praise records (extracts unique user IDs and fetches names) */
export async function populateUserNames(praiseItems: Praise[]): Promise<void> {
  if (!liveEnabled || cachePopulated) return;
  const ids = new Set<string>();
  for (const p of praiseItems) {
    // Try to grab names from OData annotations first
    const senderId = p._pr_senderid_value;
    const recipientId = p._pr_recipientid_value;
    const approverId = p._pr_approverid_value;
    const senderName = p['_pr_senderid_value@OData.Community.Display.V1.FormattedValue'];
    const recipientName = p['_pr_recipientid_value@OData.Community.Display.V1.FormattedValue'];

    if (senderId && senderName) userNameCache.set(senderId, senderName);
    else if (senderId) ids.add(senderId);

    if (recipientId && recipientName) userNameCache.set(recipientId, recipientName);
    else if (recipientId) ids.add(recipientId);

    if (approverId) ids.add(approverId);
  }
  // Remove IDs we already have
  for (const id of userNameCache.keys()) ids.delete(id);
  // Fetch remaining from Dataverse
  if (ids.size > 0) {
    try {
      const users = await dv.getUsersByIds([...ids]);
      for (const u of users) {
        userNameCache.set(u.systemuserid, u.fullname);
      }
    } catch (e) {
      console.warn('[dataClient] Failed to fetch user names:', e);
    }
  }
  cachePopulated = true;
}

/** Resolve a user ID to a display name. Uses cache in live mode, demo data in demo mode. */
export function userName(id?: string | null): string {
  if (!id) return '—';
  if (userNameCache.has(id)) return userNameCache.get(id)!;
  return demoUserName(id);
}

/**
 * Thin facade that swaps between live Dataverse and the in-memory demo
 * dataset based on whether VITE_CLIENT_ID is configured.
 */

function shouldFallbackToDemo(err: unknown): boolean {
  const msg = String(err ?? '');
  return (
    msg.includes('-> 401') ||
    msg.includes('-> 403') ||
    msg.includes('-> 400') ||
    msg.includes('failed:') ||
    msg.includes('Failed to fetch') ||
    msg.includes('NetworkError') ||
    msg.includes('not connected') ||
    msg.includes('No connection') ||
    msg.includes('No systemuser found') ||
    msg.includes('could not be resolved')
  );
}

async function withLiveFallback<T>(liveCall: () => Promise<T>, demoCall: () => Promise<T>): Promise<T> {
  if (!liveEnabled) return demoCall();
  try {
    return await liveCall();
  } catch (e) {
    console.warn('[dataClient] Live call failed, checking fallback:', e);
    if (shouldFallbackToDemo(e)) {
      liveEnabled = false;
      console.warn('[dataClient] Switched to demo mode');
      return demoCall();
    }
    throw e;
  }
}

export async function searchUsers(q: string): Promise<SystemUser[]> {
  const demo = async () => {
    const ql = q.toLowerCase();
    return DEMO_USERS.filter(
      (u) =>
        u.fullname.toLowerCase().includes(ql) ||
        u.internalemailaddress.toLowerCase().includes(ql),
    ).slice(0, 10);
  };
  return withLiveFallback(() => dv.searchUsers(q), demo);
}

export async function getMe(): Promise<SystemUser> {
  const demo = async () => DEMO_USERS.find((u) => u.systemuserid === ME_ID)!;
  return withLiveFallback(() => dv.getMe(), demo);
}

export async function listRewards(): Promise<Reward[]> {
  return withLiveFallback(() => dv.listRewards(), async () => DEMO_REWARDS);
}

export async function listFeed(): Promise<Praise[]> {
  const demo = async () => [...praiseStore].sort((a, b) => b.createdon.localeCompare(a.createdon));
  return withLiveFallback(() => dv.listFeed(), demo);
}

export async function listMyGiven(myId: string): Promise<Praise[]> {
  const demo = async () => praiseStore.filter((p) => p._pr_senderid_value === myId);
  return withLiveFallback(() => dv.listMyGiven(myId), demo);
}

export async function listMyReceived(myId: string): Promise<Praise[]> {
  const demo = async () => praiseStore.filter((p) => p._pr_recipientid_value === myId);
  return withLiveFallback(() => dv.listMyReceived(myId), demo);
}

export async function listPendingApprovalsFor(approverId: string): Promise<Praise[]> {
  const demo = async () => praiseStore.filter(
    (p) => p._pr_approverid_value === approverId && p.pr_status === 100000000,
  );
  return withLiveFallback(() => dv.listPendingApprovalsForApprover(approverId), demo);
}

export async function listInPeriod(period: string): Promise<Praise[]> {
  const demo = async () => praiseStore.filter((p) => p.pr_period === period);
  return withLiveFallback(() => dv.listInPeriod(period), demo);
}

export async function createPraise(input: CreatePraiseInput): Promise<Praise> {
  const demo = async () => {
    const p: Praise = {
      pr_praiseid: `p${praiseStore.length + 1}-${Date.now()}`,
      pr_name: input.title,
      pr_message: input.message,
      pr_category: input.category,
      pr_status: input.status,
      pr_period: input.period,
      pr_rewardvaluesnapshotusd: input.rewardValueUSD,
      _pr_senderid_value: input.senderId,
      _pr_recipientid_value: input.recipientId,
      _pr_approverid_value: input.approverId ?? null,
      _pr_rewardid_value: input.rewardId ?? null,
      createdon: new Date().toISOString(),
    };
    praiseStore = [p, ...praiseStore];
    return p;
  };
  return withLiveFallback(() => dv.createPraise(input), demo);
}

export async function updatePraiseStatus(praiseId: string, status: number): Promise<void> {
  const demo = async () => {
    praiseStore = praiseStore.map((p) =>
      p.pr_praiseid === praiseId ? { ...p, pr_status: status } : p,
    );
  };
  return withLiveFallback(() => dv.updatePraiseStatus(praiseId, status), demo);
}
