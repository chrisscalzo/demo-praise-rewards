import { useEffect, useMemo, useState } from 'react';
import {
  Body1,
  Body2,
  Button,
  Caption1,
  Input,
  MessageBar,
  Persona,
  ProgressBar,
  Spinner,
  Textarea,
  Title2,
  Title3,
  makeStyles,
  shorthands,
  tokens,
} from '@fluentui/react-components';
import {
  PersonSearchRegular,
  DismissRegular,
  GiftRegular,
  CheckmarkCircleFilled,
  HeartRegular,
} from '@fluentui/react-icons';
import { BRANDING, PRAISE_CATEGORIES, PRAISE_STATUS } from '../branding';
import * as data from '../dataClient';
import type { Reward, SystemUser } from '../dataverse';
import { budgetRemaining, currentPeriod, decideApproval } from '../approval';
import { getCategoryConfig, getRewardVisual, getApprovalTier } from '../visuals';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '800px',
    ...shorthands.gap('24px'),
  },
  budgetHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: '4px',
  },
  budgetBar: {
    marginBottom: '8px',
  },
  budgetRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  budgetButtons: {
    display: 'flex',
    ...shorthands.gap('8px'),
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    ...shorthands.gap('12px'),
  },
  recipientList: {
    display: 'flex',
    flexDirection: 'column',
    ...shorthands.gap('4px'),
    marginTop: '8px',
    ...shorthands.padding('8px'),
    backgroundColor: tokens.colorNeutralBackground1,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: tokens.shadow4,
  },
  recipientItem: {
    cursor: 'pointer',
    ...shorthands.padding('8px'),
    borderRadius: tokens.borderRadiusMedium,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  selectedRecipient: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shorthands.padding('12px'),
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: tokens.shadow2,
  },
  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '12px',
  },
  rewardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '12px',
  },
});

interface CategoryCardProps {
  value: number;
  label: string;
  isSelected: boolean;
  onClick: () => void;
}

function CategoryCard({ value, label, isSelected, onClick }: CategoryCardProps) {
  const cfg = getCategoryConfig(value);
  const Icon = cfg.Icon;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      style={{
        cursor: 'pointer',
        padding: '16px 12px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: '10px',
        borderRadius: '16px',
        border: isSelected ? `3px solid ${cfg.glowColor}` : '3px solid transparent',
        background: isSelected ? cfg.gradient : cfg.pastel,
        transform: isSelected ? 'scale(1.05)' : 'scale(1)',
        transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
        boxShadow: isSelected
          ? `0 6px 24px ${cfg.glowColor}66`
          : '0 2px 8px rgba(0,0,0,0.06)',
        minHeight: '140px',
        position: 'relative',
        outline: 'none',
      }}
    >
      {isSelected && (
        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
          <CheckmarkCircleFilled fontSize={20} primaryFill="rgba(255,255,255,0.95)" />
        </div>
      )}
      <div
        style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: isSelected ? 'rgba(255,255,255,0.22)' : cfg.iconBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isSelected ? 'none' : `0 4px 12px ${cfg.iconBg}55`,
        }}
      >
        <Icon fontSize={32} primaryFill="#ffffff" />
      </div>
      <div>
        <div
          style={{
            fontWeight: 700,
            fontSize: '13px',
            color: isSelected ? '#ffffff' : cfg.iconBg,
            lineHeight: 1.3,
          }}
        >
          {label}
        </div>
        {cfg.tagline && (
          <div
            style={{
              fontSize: '11px',
              color: isSelected ? 'rgba(255,255,255,0.8)' : '#888',
              marginTop: '3px',
              lineHeight: 1.2,
            }}
          >
            {cfg.tagline}
          </div>
        )}
      </div>
    </div>
  );
}

interface RewardCardProps {
  reward: Reward;
  isSelected: boolean;
  onClick: () => void;
}

function RewardCard({ reward, isSelected, onClick }: RewardCardProps) {
  const visual = getRewardVisual(reward);
  const tier = getApprovalTier(reward.pr_valueusd);
  const Icon = visual.Icon;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      style={{
        cursor: 'pointer',
        padding: '18px 14px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '8px',
        borderRadius: '16px',
        border: isSelected
          ? `3px solid ${visual.glowColor}`
          : `2px solid ${visual.iconBg}22`,
        background: isSelected ? visual.gradient : '#ffffff',
        transform: isSelected ? 'scale(1.04)' : 'scale(1)',
        transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
        boxShadow: isSelected
          ? `0 6px 24px ${visual.glowColor}55`
          : `0 2px 10px ${visual.iconBg}22`,
        minHeight: '160px',
        position: 'relative',
        outline: 'none',
      }}
    >
      {isSelected && (
        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
          <CheckmarkCircleFilled fontSize={20} primaryFill="rgba(255,255,255,0.95)" />
        </div>
      )}
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: isSelected ? 'rgba(255,255,255,0.22)' : visual.iconBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isSelected ? 'none' : `0 4px 14px ${visual.iconBg}66`,
        }}
      >
        <Icon fontSize={28} primaryFill="#ffffff" />
      </div>
      <div
        style={{
          fontWeight: 700,
          fontSize: '13px',
          color: isSelected ? '#ffffff' : '#222',
          lineHeight: 1.3,
        }}
      >
        {reward.pr_name}
      </div>
      <div
        style={{
          fontSize: '22px',
          fontWeight: 800,
          color: isSelected ? '#ffffff' : visual.iconBg,
          lineHeight: 1,
        }}
      >
        ${reward.pr_valueusd}
      </div>
      {reward.pr_description && (
        <div style={{ fontSize: '11px', color: isSelected ? 'rgba(255,255,255,0.75)' : '#888', lineHeight: 1.3 }}>
          {reward.pr_description}
        </div>
      )}
      <div
        style={{
          fontSize: '11px',
          fontWeight: 600,
          padding: '3px 10px',
          borderRadius: '20px',
          background: isSelected ? 'rgba(255,255,255,0.2)' : tier.bg,
          color: isSelected ? '#fff' : tier.fg,
          marginTop: '2px',
        }}
      >
        {tier.label}
      </div>
    </div>
  );
}

function NoRewardCard({ isSelected, onClick }: { isSelected: boolean; onClick: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      style={{
        cursor: 'pointer',
        padding: '18px 14px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '8px',
        borderRadius: '16px',
        border: isSelected ? '3px solid #9E9E9E' : '3px solid transparent',
        background: isSelected
          ? 'linear-gradient(135deg, #546E7A 0%, #37474F 100%)'
          : '#F5F5F5',
        transform: isSelected ? 'scale(1.04)' : 'scale(1)',
        transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
        boxShadow: isSelected ? '0 6px 24px #9E9E9E44' : '0 2px 8px rgba(0,0,0,0.06)',
        minHeight: '160px',
        position: 'relative',
        outline: 'none',
      }}
    >
      {isSelected && (
        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
          <CheckmarkCircleFilled fontSize={20} primaryFill="rgba(255,255,255,0.95)" />
        </div>
      )}
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: isSelected ? 'rgba(255,255,255,0.22)' : '#78909C',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isSelected ? 'none' : '0 4px 12px #78909C55',
        }}
      >
        <HeartRegular fontSize={28} primaryFill="#ffffff" />
      </div>
      <div style={{ fontWeight: 700, fontSize: '13px', color: isSelected ? '#ffffff' : '#444' }}>
        No Reward
      </div>
      <div style={{ fontSize: '22px', fontWeight: 800, color: isSelected ? '#ffffff' : '#78909C', lineHeight: 1 }}>
        $0
      </div>
      <div style={{ fontSize: '11px', color: isSelected ? 'rgba(255,255,255,0.75)' : '#888', lineHeight: 1.3 }}>
        Words of recognition
      </div>
      <div
        style={{
          fontSize: '11px',
          fontWeight: 600,
          padding: '3px 10px',
          borderRadius: '20px',
          background: isSelected ? 'rgba(255,255,255,0.2)' : '#ECEFF1',
          color: isSelected ? '#fff' : '#546E7A',
          marginTop: '2px',
        }}
      >
        ⚡ Instant
      </div>
    </div>
  );
}

export function GivePraise() {
  const styles = useStyles();
  const [me, setMe] = useState<SystemUser | null>(null);
  const [recipientQuery, setRecipientQuery] = useState('');
  const [recipients, setRecipients] = useState<SystemUser[]>([]);
  const [recipient, setRecipient] = useState<SystemUser | null>(null);
  const [category, setCategory] = useState<number>(PRAISE_CATEGORIES[0].value);
  const [message, setMessage] = useState('');
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [rewardId, setRewardId] = useState<string | null>(null);
  const [budgetLeft, setBudgetLeft] = useState<number>(BRANDING.perManagerMonthlyBudgetUSD);
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ kind: 'success' | 'error' | 'warning'; text: string } | null>(null);

  useEffect(() => {
    data.getMe().then(setMe).catch((e) => console.error('[GivePraise] getMe failed:', e));
    data.listRewards().then(setRewards).catch((e) => console.error('[GivePraise] listRewards failed:', e));
  }, []);

  useEffect(() => {
    const period = currentPeriod();
    data
      .listInPeriod(period)
      .then((records) => {
        const mine = records.filter((r) => r._pr_senderid_value === me?.systemuserid);
        const remaining = budgetRemaining(
          mine.map((r) => ({
            status: r.pr_status,
            period: r.pr_period,
            rewardValueUSD: r.pr_rewardvaluesnapshotusd ?? 0,
          })),
          period,
          BRANDING.perManagerMonthlyBudgetUSD,
        );
        setBudgetLeft(remaining);
      })
      .catch(() => undefined);
  }, [me]);

  useEffect(() => {
    if (recipientQuery.length < 3) {
      setRecipients([]);
      return;
    }
    const t = setTimeout(() => {
      data
        .searchUsers(recipientQuery)
        .then(setRecipients)
        .catch(() => setRecipients([]));
    }, 200);
    return () => clearTimeout(t);
  }, [recipientQuery]);

  const selectedReward = useMemo(
    () => rewards.find((r) => r.pr_rewardcatalogid === rewardId) ?? null,
    [rewards, rewardId],
  );
  const rewardValue = selectedReward?.pr_valueusd ?? 0;

  const decision = decideApproval({
    rewardValueUSD: rewardValue,
    autoApproveThresholdUSD: BRANDING.autoApproveThresholdUSD,
    budgetRemainingUSD: budgetLeft,
  });

  async function handleSubmit() {
    if (!me || !recipient || !message.trim()) {
      setResultMsg({ kind: 'error', text: 'Recipient and message are required.' });
      return;
    }
    if (decision.blocked) {
      setResultMsg({ kind: 'error', text: decision.reason });
      return;
    }
    setSubmitting(true);
    try {
      const approverId =
        decision.status === 'Pending' ? me._parentsystemuserid_value ?? null : null;
      await data.createPraise({
        senderId: me.systemuserid,
        recipientId: recipient.systemuserid,
        approverId,
        rewardId: rewardId,
        rewardValueUSD: rewardValue,
        category,
        status: PRAISE_STATUS[decision.status],
        message,
        period: currentPeriod(),
        title: `${me.fullname} -> ${recipient.fullname}`,
      });
      setResultMsg({
        kind: 'success',
        text: `Praise sent — ${decision.status}. ${decision.reason}`,
      });
      setMessage('');
      setRewardId(null);
      setRecipient(null);
      setRecipientQuery('');
      const period = currentPeriod();
      const records = await data.listInPeriod(period);
      const mine = records.filter((r) => r._pr_senderid_value === me.systemuserid);
      setBudgetLeft(
        budgetRemaining(
          mine.map((r) => ({
            status: r.pr_status,
            period: r.pr_period,
            rewardValueUSD: r.pr_rewardvaluesnapshotusd ?? 0,
          })),
          period,
          BRANDING.perManagerMonthlyBudgetUSD,
        ),
      );
    } catch (e) {
      setResultMsg({ kind: 'error', text: String(e) });
    } finally {
      setSubmitting(false);
    }
  }

  if (!me) return <Spinner label="Loading…" />;

  const budgetPct = Math.max(0, Math.min(1, budgetLeft / BRANDING.perManagerMonthlyBudgetUSD));
  const budgetColor = budgetPct < 0.2 ? 'error' : budgetPct < 0.5 ? 'warning' : 'success';

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <div className={styles.budgetHeader}>
          <Title2>Give Recognition</Title2>
          <Body2>
            <strong>${budgetLeft.toFixed(2)}</strong> left this month
          </Body2>
        </div>
        <ProgressBar
          className={styles.budgetBar}
          value={budgetPct}
          color={budgetColor}
          thickness="large"
        />
        <div className={styles.budgetRow}>
          <Caption1>Resets at end of {currentPeriod()}</Caption1>
          <div className={styles.budgetButtons}>
            <Button size="small" appearance="subtle" icon={<GiftRegular />} onClick={() => alert('Requesting $100 budget extension...')}>+$100</Button>
            <Button size="small" appearance="subtle" icon={<GiftRegular />} onClick={() => alert('Requesting $500 budget extension...')}>+$500</Button>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <Title3>Who do you want to recognize?</Title3>
        {recipient ? (
          <div className={styles.selectedRecipient}>
            <Persona
              name={recipient.fullname}
              secondaryText={recipient.internalemailaddress}
              size="extra-large"
              presence={{ status: 'available' }}
            />
            <Button
              icon={<DismissRegular />}
              appearance="transparent"
              onClick={() => { setRecipient(null); setRecipientQuery(''); }}
              title="Clear selection"
            />
          </div>
        ) : (
          <div style={{ position: 'relative' }}>
            <Input
              size="large"
              placeholder="Start typing a name or email..."
              contentBefore={<PersonSearchRegular />}
              value={recipientQuery}
              onChange={(e) => setRecipientQuery(e.target.value)}
              style={{ width: '100%' }}
            />
            {recipients.length > 0 && (
              <div className={styles.recipientList}>
                {recipients.map((u) => (
                  <div
                    key={u.systemuserid}
                    className={styles.recipientItem}
                    onClick={() => { setRecipient(u); setRecipientQuery(u.fullname); setRecipients([]); }}
                  >
                    <Persona name={u.fullname} secondaryText={u.internalemailaddress} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className={styles.section}>
        <Title3>Category</Title3>
        <div className={styles.categoryGrid}>
          {PRAISE_CATEGORIES.map((c) => (
            <CategoryCard
              key={c.value}
              value={c.value}
              label={c.label}
              isSelected={category === c.value}
              onClick={() => setCategory(c.value)}
            />
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <Title3>Say thanks</Title3>
        <Textarea
          size="large"
          rows={4}
          value={message}
          onChange={(_, d) => setMessage(d.value)}
          placeholder="Be specific. What did they do? What impact did it have?"
        />
      </div>

      <div className={styles.section}>
        <Title3>Add a reward (optional)</Title3>
        <div className={styles.rewardGrid}>
          <NoRewardCard isSelected={rewardId === null} onClick={() => setRewardId(null)} />
          {rewards.map((r) => (
            <RewardCard
              key={r.pr_rewardcatalogid}
              reward={r}
              isSelected={rewardId === r.pr_rewardcatalogid}
              onClick={() => setRewardId(r.pr_rewardcatalogid)}
            />
          ))}
        </div>
      </div>

      <div className={styles.section} style={{ marginTop: '16px' }}>
        <Body1>
          <strong>Will be:</strong> {decision.status} — {decision.reason}
        </Body1>

        {resultMsg && (
          <MessageBar intent={resultMsg.kind === 'success' ? 'success' : resultMsg.kind === 'warning' ? 'warning' : 'error'}>
            {resultMsg.text}
          </MessageBar>
        )}

        <Button
          appearance="primary"
          size="large"
          disabled={submitting || decision.blocked || !recipient || !message.trim()}
          onClick={handleSubmit}
          data-testid="send-praise"
        >
          {submitting ? 'Submitting…' : 'Send Recognition'}
        </Button>
      </div>
    </div>
  );
}
