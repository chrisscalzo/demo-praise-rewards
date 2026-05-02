import { useEffect, useMemo, useState } from 'react';
import { Body1, Caption1, Spinner, Title2, Title3, makeStyles, shorthands } from '@fluentui/react-components';
import {
  TrophyRegular,
  WalletRegular,
  HeartPulseRegular,
  PeopleRegular,
} from '@fluentui/react-icons';
import { BRANDING, PRAISE_CATEGORIES } from '../branding';
import * as data from '../dataClient';
import { userName } from '../dataClient';
import type { Praise, SystemUser } from '../dataverse';
import { budgetRemaining, currentPeriod } from '../approval';
import { Avatar, IconBadge, getCategoryConfig, type IconComponent } from '../visuals';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    ...shorthands.gap('20px'),
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '14px',
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '14px',
  },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    ...shorthands.padding('20px'),
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.04)',
  },
  catRow: {
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('12px'),
    marginBottom: '14px',
  },
  catLabel: {
    flex: 1,
    minWidth: 0,
  },
  bar: {
    height: '8px',
    backgroundColor: '#F1F3F5',
    borderRadius: '999px',
    overflow: 'hidden',
    marginTop: '4px',
  },
  fill: {
    height: '100%',
    borderRadius: '999px',
    transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  rankRow: {
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('12px'),
    paddingTop: '10px',
    paddingBottom: '10px',
    borderBottom: '1px solid #F1F3F5',
  },
  rankBadge: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '13px',
    color: '#fff',
    flexShrink: 0,
  },
  rankCount: {
    fontWeight: 800,
    fontSize: '16px',
  },
});

interface KpiTileProps {
  label: string;
  value: string;
  hint?: string;
  Icon: IconComponent;
  gradient: string;
}

function KpiTile({ label, value, hint, Icon, gradient }: KpiTileProps) {
  return (
    <div
      style={{
        position: 'relative',
        background: gradient,
        borderRadius: '16px',
        padding: '20px',
        color: '#fff',
        minHeight: '130px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 4px 18px rgba(0,0,0,0.12)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '14px',
          right: '14px',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.18)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(2px)',
        }}
      >
        <Icon fontSize={22} primaryFill="#ffffff" />
      </div>
      <div style={{ fontSize: '13px', opacity: 0.85, fontWeight: 600 }}>{label}</div>
      <div>
        <div style={{ fontSize: '34px', fontWeight: 800, lineHeight: 1 }}>{value}</div>
        {hint && <div style={{ fontSize: '12px', opacity: 0.85, marginTop: '6px' }}>{hint}</div>}
      </div>
    </div>
  );
}

const RANK_COLORS = [
  'linear-gradient(135deg, #FFD54F 0%, #F57F17 100%)',
  'linear-gradient(135deg, #B0BEC5 0%, #607D8B 100%)',
  'linear-gradient(135deg, #BCAAA4 0%, #6D4C41 100%)',
  'linear-gradient(135deg, #90A4AE 0%, #455A64 100%)',
  'linear-gradient(135deg, #90A4AE 0%, #455A64 100%)',
];

export function Insights() {
  const styles = useStyles();
  const [feed, setFeed] = useState<Praise[] | null>(null);
  const [me, setMe] = useState<SystemUser | null>(null);

  useEffect(() => {
    data.getMe().then(setMe).catch(() => undefined);
    data.listFeed().then((items) => {
      data.populateUserNames(items);
      setFeed(items);
    }).catch(() => setFeed([]));
  }, []);

  const period = currentPeriod();

  const stats = useMemo(() => {
    if (!feed) return null;
    const counts: Record<number, number> = {};
    const recipientCounts: Record<string, number> = {};
    let totalRewardValue = 0;
    let rewardCount = 0;
    for (const p of feed) {
      counts[p.pr_category] = (counts[p.pr_category] ?? 0) + 1;
      const r = p._pr_recipientid_value ?? '';
      if (r) recipientCounts[r] = (recipientCounts[r] ?? 0) + 1;
      const v = p.pr_rewardvaluesnapshotusd ?? 0;
      if (v > 0) {
        totalRewardValue += v;
        rewardCount += 1;
      }
    }
    const top = Object.entries(recipientCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const myMine = feed.filter((p) => p._pr_senderid_value === me?.systemuserid);
    const left = budgetRemaining(
      myMine.map((p) => ({
        status: p.pr_status,
        period: p.pr_period,
        rewardValueUSD: p.pr_rewardvaluesnapshotusd ?? 0,
      })),
      period,
      BRANDING.perManagerMonthlyBudgetUSD,
    );
    const totalThisPeriod = feed.filter((p) => p.pr_period === period).length;
    const uniqueRecipients = Object.keys(recipientCounts).length;
    const topCategoryEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const topCategoryValue = topCategoryEntry ? Number(topCategoryEntry[0]) : null;
    return {
      counts,
      top,
      left,
      totalThisPeriod,
      totalRewardValue,
      rewardCount,
      uniqueRecipients,
      topCategoryValue,
    };
  }, [feed, me, period]);

  if (!feed || !stats) return <Spinner label="Loading insights…" />;

  const max = Math.max(1, ...Object.values(stats.counts));
  const budgetPct = Math.max(
    0,
    Math.min(1, stats.left / BRANDING.perManagerMonthlyBudgetUSD),
  );
  const topCategory =
    stats.topCategoryValue !== null ? getCategoryConfig(stats.topCategoryValue) : null;

  return (
    <div className={styles.container}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <Title2>Insights</Title2>
        <Caption1 style={{ color: '#90A4AE' }}>Period: {period}</Caption1>
      </div>

      <div className={styles.kpiGrid}>
        <KpiTile
          label="Recognitions this period"
          value={String(stats.totalThisPeriod)}
          hint={`${feed.length} all-time`}
          Icon={HeartPulseRegular}
          gradient="linear-gradient(135deg, #1976D2 0%, #0D47A1 100%)"
        />
        <KpiTile
          label="My budget left"
          value={`$${stats.left.toFixed(0)}`}
          hint={`of $${BRANDING.perManagerMonthlyBudgetUSD} · ${(budgetPct * 100).toFixed(0)}% remaining`}
          Icon={WalletRegular}
          gradient="linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)"
        />
        <KpiTile
          label="Rewards delivered"
          value={`$${stats.totalRewardValue.toFixed(0)}`}
          hint={`${stats.rewardCount} reward${stats.rewardCount === 1 ? '' : 's'} attached`}
          Icon={TrophyRegular}
          gradient="linear-gradient(135deg, #F57F17 0%, #E65100 100%)"
        />
        <KpiTile
          label="People recognized"
          value={String(stats.uniqueRecipients)}
          hint={topCategory ? `Top theme: ${topCategory.label}` : 'across the team'}
          Icon={PeopleRegular}
          gradient="linear-gradient(135deg, #7B1FA2 0%, #4A148C 100%)"
        />
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.panel}>
          <Title3>By category</Title3>
          <Caption1 style={{ color: '#90A4AE', display: 'block', marginBottom: '4px' }}>All-time distribution</Caption1>
          <div style={{ marginTop: 16 }}>
            {PRAISE_CATEGORIES.map((c) => {
              const cfg = getCategoryConfig(c.value);
              const n = stats.counts[c.value] ?? 0;
              const pct = (n / max) * 100;
              return (
                <div key={c.value} className={styles.catRow}>
                  <IconBadge Icon={cfg.Icon} bg={cfg.iconBg} size={32} iconSize={16} glow={cfg.glowColor} />
                  <div className={styles.catLabel}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <Body1 style={{ fontWeight: 600 }}>{c.label}</Body1>
                      <span style={{ fontWeight: 700, color: cfg.iconBg }}>{n}</span>
                    </div>
                    <div className={styles.bar}>
                      <div
                        className={styles.fill}
                        style={{ width: `${pct}%`, background: cfg.gradient }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.panel}>
          <Title3>Top recognized</Title3>
          <Caption1 style={{ color: '#90A4AE', display: 'block', marginBottom: '4px' }}>Most-praised teammates</Caption1>
          <div style={{ marginTop: 12 }}>
            {stats.top.length === 0 ? (
              <Body1 style={{ color: '#90A4AE', marginTop: '12px' }}>No recognition yet.</Body1>
            ) : (
              stats.top.map(([id, n], idx) => (
                <div
                  key={id}
                  className={styles.rankRow}
                  style={idx === stats.top.length - 1 ? { borderBottom: 'none' } : undefined}
                >
                  <div className={styles.rankBadge} style={{ background: RANK_COLORS[idx] }}>
                    {idx + 1}
                  </div>
                  <Avatar id={id} name={userName(id)} size={36} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Body1 style={{ fontWeight: 600 }}>{userName(id)}</Body1>
                    <Caption1 style={{ color: '#90A4AE' }}>
                      {n} recognition{n === 1 ? '' : 's'}
                    </Caption1>
                  </div>
                  <span className={styles.rankCount} style={{ color: '#1976D2' }}>×{n}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
