/**
 * Pure approval-rule + budget logic.
 *
 * Kept pure (no fetch / no MSAL) so it is unit-testable.
 */
import { PRAISE_STATUS, type PraiseStatus } from './branding';

export type ApprovalDecision = {
  status: PraiseStatus;
  /** Human-readable reason (used for telemetry / UI hints). */
  reason: string;
  /** True when the submission must be blocked outright. */
  blocked: boolean;
};

export type ApprovalInputs = {
  rewardValueUSD: number;
  autoApproveThresholdUSD: number;
  budgetRemainingUSD: number;
};

export function decideApproval(input: ApprovalInputs): ApprovalDecision {
  const { rewardValueUSD, autoApproveThresholdUSD, budgetRemainingUSD } = input;

  if (rewardValueUSD < 0) {
    return { status: 'Rejected', reason: 'Reward value cannot be negative.', blocked: true };
  }
  if (rewardValueUSD === 0) {
    return { status: 'AutoApproved', reason: 'No reward attached.', blocked: false };
  }
  if (rewardValueUSD > budgetRemainingUSD) {
    return {
      status: 'Rejected',
      reason: `Budget exhausted: $${budgetRemainingUSD.toFixed(2)} remaining, reward is $${rewardValueUSD.toFixed(2)}.`,
      blocked: true,
    };
  }
  if (rewardValueUSD <= autoApproveThresholdUSD) {
    return {
      status: 'AutoApproved',
      reason: `Reward within auto-approve threshold ($${autoApproveThresholdUSD}).`,
      blocked: false,
    };
  }
  return {
    status: 'Pending',
    reason: `Reward exceeds $${autoApproveThresholdUSD} — manager approval required.`,
    blocked: false,
  };
}

export function statusToCode(s: PraiseStatus): number {
  return PRAISE_STATUS[s];
}

export function currentPeriod(d: Date = new Date()): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export type PraiseLike = {
  status: number;
  period: string;
  rewardValueUSD: number;
};

export function spentInPeriod(records: PraiseLike[], period: string): number {
  const counted = new Set<number>([
    PRAISE_STATUS.Approved,
    PRAISE_STATUS.AutoApproved,
    PRAISE_STATUS.Delivered,
  ]);
  return records
    .filter((r) => r.period === period && counted.has(r.status))
    .reduce((sum, r) => sum + (r.rewardValueUSD || 0), 0);
}

export function budgetRemaining(
  records: PraiseLike[],
  period: string,
  allocationUSD: number,
): number {
  return Math.max(0, allocationUSD - spentInPeriod(records, period));
}
