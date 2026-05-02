import { useState } from 'react';
import { Body1, Caption1, makeStyles, shorthands } from '@fluentui/react-components';
import { ArrowRightRegular } from '@fluentui/react-icons';
import type { Praise } from '../dataverse';
import { userName } from '../dataClient';
import {
  Avatar,
  Chip,
  IconBadge,
  getCategoryConfig,
  getRewardVisualByName,
  getStatusVisual,
} from '../visuals';

const useStyles = makeStyles({
  card: {
    marginBottom: '14px',
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    ...shorthands.padding('16px', '18px'),
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.04)',
    transition: 'transform 0.18s ease, box-shadow 0.18s ease',
    position: 'relative',
    overflow: 'hidden',
  },
  cardHover: {
    transform: 'translateY(-2px)',
    boxShadow: '0 2px 4px rgba(0,0,0,0.06), 0 10px 24px rgba(0,0,0,0.08)',
  },
  accentStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '5px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('12px'),
    marginBottom: '12px',
  },
  arrow: {
    color: '#90A4AE',
    fontSize: '18px',
    margin: '0 4px',
  },
  message: {
    marginTop: '4px',
    marginBottom: '12px',
    paddingLeft: '4px',
    fontSize: '15px',
    lineHeight: 1.5,
    color: '#222',
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('8px'),
    flexWrap: 'wrap',
    paddingTop: '4px',
    borderTop: '1px solid #f0f0f0',
    marginTop: '4px',
  },
  metaPad: { paddingTop: '12px' },
  spacer: { flex: 1 },
  ts: { color: '#90A4AE' },
});

function formatRelative(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.round(ms / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

interface PraiseCardProps {
  praise: Praise;
  rewardLookup?: (id: string) => { name: string; description?: string } | undefined;
}

export function PraiseCard({ praise, rewardLookup }: PraiseCardProps) {
  const styles = useStyles();
  const [hover, setHover] = useState(false);

  const senderId = praise._pr_senderid_value ?? '';
  const recipientId = praise._pr_recipientid_value ?? '';
  const senderName =
    praise['_pr_senderid_value@OData.Community.Display.V1.FormattedValue'] ??
    userName(senderId);
  const recipientName =
    praise['_pr_recipientid_value@OData.Community.Display.V1.FormattedValue'] ??
    userName(recipientId);

  const cat = getCategoryConfig(praise.pr_category);
  const status = getStatusVisual(praise.pr_status);
  const value = praise.pr_rewardvaluesnapshotusd ?? 0;

  const rewardId = praise._pr_rewardid_value ?? null;
  const rewardMeta = rewardId && rewardLookup ? rewardLookup(rewardId) : undefined;
  const rewardName = rewardMeta?.name ?? '';
  const rewardVisual = value > 0 ? getRewardVisualByName(rewardName, rewardMeta?.description) : null;

  return (
    <div
      className={`${styles.card} ${hover ? styles.cardHover : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className={styles.accentStripe} style={{ background: cat.gradient }} />

      <div className={styles.header} style={{ paddingLeft: '6px' }}>
        <Avatar id={senderId} name={senderName} size={42} />
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
            <strong style={{ fontSize: '14px' }}>{senderName}</strong>
            <ArrowRightRegular fontSize={16} primaryFill="#90A4AE" />
            <strong style={{ fontSize: '14px' }}>{recipientName}</strong>
          </div>
          <Caption1 className={styles.ts}>{formatRelative(praise.createdon)}</Caption1>
        </div>
        <Avatar id={recipientId} name={recipientName} size={42} />
      </div>

      <Body1 className={styles.message}>"{praise.pr_message}"</Body1>

      <div className={`${styles.meta} ${styles.metaPad}`}>
        <IconBadge Icon={cat.Icon} bg={cat.iconBg} size={28} iconSize={14} glow={cat.glowColor} />
        <Chip bg={cat.pastel} fg={cat.iconBg} size="sm">
          {cat.label}
        </Chip>

        {rewardVisual && (
          <>
            <IconBadge
              Icon={rewardVisual.Icon}
              bg={rewardVisual.iconBg}
              size={28}
              iconSize={14}
              glow={rewardVisual.glowColor}
            />
            <Chip bg={rewardVisual.pastel} fg={rewardVisual.iconBg} size="sm">
              {rewardName ? `${rewardName} · $${value.toFixed(0)}` : `$${value.toFixed(0)} reward`}
            </Chip>
          </>
        )}

        <span className={styles.spacer} />

        <Chip bg={status.bg} fg={status.fg} Icon={status.Icon} size="sm">
          {status.label}
        </Chip>
      </div>
    </div>
  );
}
