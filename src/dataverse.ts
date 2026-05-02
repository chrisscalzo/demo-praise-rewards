/**
 * Typed wrapper around the generated MicrosoftDataverseService.
 * Follows the same pattern as demo-app-commercial-approvals:
 * - Uses *WithOrganization SDK methods
 * - Discovers org URL via GetOrganizations()
 * - No isPowerAppsRuntime() branching — SDK handles auth in Power Apps host
 * - Demo/offline fallback is handled by dataClient.ts
 */

import { MicrosoftDataverseService } from './generated';
import type { EntityItem } from './generated/models/MicrosoftDataverseModel';
import type { IOperationResult } from '@microsoft/power-apps/data';

// ─── Helpers ────────────────────────────────────────────────────

function mapItem<T>(item: EntityItem): T {
  const raw = item.dynamicProperties ?? item;
  return raw as T;
}

function mapItems<T>(items: EntityItem[]): T[] {
  return items.map((item) => mapItem<T>(item));
}

function ensureSuccess<T>(
  result: IOperationResult<T>,
  operation: string,
): T {
  if (!result.success) {
    const message = result.error?.message ?? 'Unknown Dataverse error';
    throw new Error(`${operation} failed: ${message}`);
  }
  return result.data;
}

let cachedOrganizationUrl: string | null = null;

function normalizeOrganizationUrl(url: string): string {
  return url.replace(/\/$/, '');
}

async function getOrganizationUrl(): Promise<string> {
  if (cachedOrganizationUrl) return cachedOrganizationUrl;

  const configuredUrl = import.meta.env.VITE_DATAVERSE_ORGANIZATION_URL;
  if (configuredUrl && configuredUrl.trim().length > 0) {
    cachedOrganizationUrl = normalizeOrganizationUrl(configuredUrl.trim());
    return cachedOrganizationUrl;
  }

  const organizationsResult = await MicrosoftDataverseService.GetOrganizations();
  const organizations = ensureSuccess(organizationsResult, 'GetOrganizations');
  const discoveredUrl = (organizations as { value?: { Url?: string }[] }).value?.[0]?.Url;

  if (!discoveredUrl) {
    throw new Error(
      'Dataverse organization URL could not be resolved. Set VITE_DATAVERSE_ORGANIZATION_URL in .env.local.',
    );
  }

  cachedOrganizationUrl = normalizeOrganizationUrl(discoveredUrl);
  return cachedOrganizationUrl;
}

// ─── Generic CRUD ───────────────────────────────────────────────

export async function listRecords<T>(
  entitySet: string,
  options?: {
    select?: string;
    filter?: string;
    orderby?: string;
    expand?: string;
    top?: number;
  },
): Promise<T[]> {
  const organization = await getOrganizationUrl();
  const result = await MicrosoftDataverseService.ListRecordsWithOrganization(
    organization,
    entitySet,
    'return=representation,odata.include-annotations="*"',
    'application/json',
    false,
    undefined,
    options?.select,
    options?.filter,
    options?.orderby,
    options?.expand,
    undefined,
    options?.top,
  );

  const data = ensureSuccess(result, `ListRecordsWithOrganization(${entitySet})`) as {
    value?: EntityItem[];
  };

  const items = data?.value ?? [];
  return mapItems<T>(items);
}

export async function getRecord<T>(
  entitySet: string,
  id: string,
  options?: { select?: string; expand?: string },
): Promise<T> {
  const organization = await getOrganizationUrl();
  const result = await MicrosoftDataverseService.GetItemWithOrganization(
    'return=representation',
    'application/json',
    organization,
    entitySet,
    id,
    false,
    undefined,
    options?.select,
    options?.expand,
  );
  return ensureSuccess(result, `GetItemWithOrganization(${entitySet}, ${id})`) as T;
}

export async function createRecord(
  entitySet: string,
  data: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const organization = await getOrganizationUrl();
  const result = await MicrosoftDataverseService.CreateRecordWithOrganization(
    'return=representation',
    'application/json',
    organization,
    entitySet,
    data,
  );
  return ensureSuccess(
    result as unknown as IOperationResult<Record<string, unknown>>,
    `CreateRecordWithOrganization(${entitySet})`,
  );
}

export async function updateRecord(
  entitySet: string,
  id: string,
  data: Record<string, unknown>,
): Promise<void> {
  const organization = await getOrganizationUrl();
  const result = await MicrosoftDataverseService.UpdateRecordWithOrganization(
    'return=representation',
    'application/json',
    organization,
    entitySet,
    id,
    data,
  );
  ensureSuccess(result, `UpdateRecordWithOrganization(${entitySet}, ${id})`);
}

export async function deleteRecord(
  entitySet: string,
  id: string,
): Promise<void> {
  const organization = await getOrganizationUrl();
  const result = await MicrosoftDataverseService.DeleteRecordWithOrganization(
    organization,
    entitySet,
    id,
  );
  ensureSuccess(result, `DeleteRecordWithOrganization(${entitySet}, ${id})`);
}

// ─── Types ──────────────────────────────────────────────────────

export type SystemUser = {
  systemuserid: string;
  fullname: string;
  internalemailaddress: string;
  jobtitle?: string | null;
  parentsystemuserid?: string | null;
  '_parentsystemuserid_value'?: string | null;
};

export type Reward = {
  pr_rewardcatalogid: string;
  pr_name: string;
  pr_valueusd: number;
  pr_description?: string;
  pr_imageurl?: string;
  pr_active: boolean;
};

export type Praise = {
  pr_praiseid: string;
  pr_name: string;
  pr_message: string;
  pr_category: number;
  pr_status: number;
  pr_period: string;
  pr_rewardvaluesnapshotusd?: number;
  '_pr_senderid_value'?: string;
  '_pr_recipientid_value'?: string;
  '_pr_approverid_value'?: string | null;
  '_pr_rewardid_value'?: string | null;
  createdon: string;
  '_pr_senderid_value@OData.Community.Display.V1.FormattedValue'?: string;
  '_pr_recipientid_value@OData.Community.Display.V1.FormattedValue'?: string;
  'pr_category@OData.Community.Display.V1.FormattedValue'?: string;
  'pr_status@OData.Community.Display.V1.FormattedValue'?: string;
};

export type CreatePraiseInput = {
  senderId: string;
  recipientId: string;
  approverId?: string | null;
  rewardId?: string | null;
  rewardValueUSD: number;
  category: number;
  status: number;
  message: string;
  period: string;
  title: string;
};

// ─── Entity sets ────────────────────────────────────────────────

const ENTITY_SETS = {
  systemusers: 'systemusers',
  praises: 'pr_praises',
  rewardCatalogs: 'pr_rewardcatalogs',
} as const;

// ─── Domain operations ─────────────────────────────────────────

export async function searchUsers(query: string, top = 10): Promise<SystemUser[]> {
  const safe = query.replace(/'/g, "''");
  return listRecords<SystemUser>(ENTITY_SETS.systemusers, {
    select: 'systemuserid,fullname,internalemailaddress,jobtitle,_parentsystemuserid_value',
    filter: `isdisabled eq false and accessmode eq 0 and (contains(fullname,'${safe}') or contains(internalemailaddress,'${safe}'))`,
    top,
  });
}

export async function getMe(): Promise<SystemUser> {
  // Use EqualUserId — Dataverse resolves the current user server-side.
  // No need for WhoAmI or AAD objectId lookup.
  const users = await listRecords<SystemUser>(ENTITY_SETS.systemusers, {
    select: 'systemuserid,fullname,internalemailaddress,jobtitle,_parentsystemuserid_value',
    filter: "Microsoft.Dynamics.CRM.EqualUserId(PropertyName='systemuserid')",
    top: 1,
  });
  if (users.length === 0) throw new Error('No systemuser found for current user');
  return users[0];
}

export async function getUsersByIds(ids: string[]): Promise<SystemUser[]> {
  if (ids.length === 0) return [];
  const unique = [...new Set(ids)];
  // OData 'in' filter: systemuserid eq 'id1' or systemuserid eq 'id2' ...
  const filter = unique.map((id) => `systemuserid eq '${id}'`).join(' or ');
  return listRecords<SystemUser>(ENTITY_SETS.systemusers, {
    select: 'systemuserid,fullname',
    filter,
  });
}

export async function listRewards(activeOnly = true): Promise<Reward[]> {
  return listRecords<Reward>(ENTITY_SETS.rewardCatalogs, {
    select: 'pr_rewardcatalogid,pr_name,pr_valueusd,pr_description,pr_imageurl,pr_active',
    filter: activeOnly ? 'pr_active eq true' : undefined,
    orderby: 'pr_valueusd asc',
  });
}

export async function listFeed(top = 50): Promise<Praise[]> {
  return listRecords<Praise>(ENTITY_SETS.praises, {
    select: 'pr_praiseid,pr_name,pr_message,pr_category,pr_status,pr_period,pr_rewardvaluesnapshotusd,_pr_senderid_value,_pr_recipientid_value,_pr_rewardid_value,createdon',
    orderby: 'createdon desc',
    top,
  });
}

export async function listMyGiven(myUserId: string, top = 50): Promise<Praise[]> {
  return listRecords<Praise>(ENTITY_SETS.praises, {
    filter: `_pr_senderid_value eq ${myUserId}`,
    orderby: 'createdon desc',
    top,
  });
}

export async function listMyReceived(myUserId: string, top = 50): Promise<Praise[]> {
  return listRecords<Praise>(ENTITY_SETS.praises, {
    filter: `_pr_recipientid_value eq ${myUserId}`,
    orderby: 'createdon desc',
    top,
  });
}

export async function listPendingApprovalsForApprover(approverId: string): Promise<Praise[]> {
  return listRecords<Praise>(ENTITY_SETS.praises, {
    filter: `_pr_approverid_value eq ${approverId} and pr_status eq 100000000`,
    orderby: 'createdon desc',
  });
}

export async function listInPeriod(period: string): Promise<Praise[]> {
  const safe = period.replace(/'/g, "''");
  return listRecords<Praise>(ENTITY_SETS.praises, {
    select: 'pr_praiseid,pr_status,pr_period,pr_rewardvaluesnapshotusd,_pr_senderid_value',
    filter: `pr_period eq '${safe}'`,
  });
}

export async function createPraise(input: CreatePraiseInput): Promise<Praise> {
  const body: Record<string, unknown> = {
    pr_name: input.title,
    pr_message: input.message,
    pr_category: input.category,
    pr_status: input.status,
    pr_period: input.period,
    pr_rewardvaluesnapshotusd: input.rewardValueUSD,
    'pr_senderid@odata.bind': `/systemusers(${input.senderId})`,
    'pr_recipientid@odata.bind': `/systemusers(${input.recipientId})`,
  };
  if (input.approverId) body['pr_approverid@odata.bind'] = `/systemusers(${input.approverId})`;
  if (input.rewardId) body['pr_rewardid@odata.bind'] = `/pr_rewardcatalogs(${input.rewardId})`;

  return createRecord(ENTITY_SETS.praises, body) as unknown as Promise<Praise>;
}

export async function updatePraiseStatus(praiseId: string, status: number): Promise<void> {
  await updateRecord(ENTITY_SETS.praises, praiseId, { pr_status: status });
}
