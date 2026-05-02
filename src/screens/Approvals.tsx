import { useEffect, useMemo, useState } from 'react';
import {
  Body1,
  Button,
  Caption1,
  Spinner,
  Title2,
  makeStyles,
  shorthands,
} from '@fluentui/react-components';
import {
  CheckmarkCircleRegular,
  DismissCircleRegular,
  ClockRegular,
  WalletRegular,
} from '@fluentui/react-icons';
import { PRAISE_STATUS } from '../branding';
import * as data from '../dataClient';
import { PraiseCard } from '../components/PraiseCard';
import { IconBadge } from '../visuals';
import type { Praise, Reward, SystemUser } from '../dataverse';

const useStyles = makeStyles({
  container: { display: 'flex', flexDirection: 'column', ...shorthands.gap('16px') },
  header: {
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('14px'),
    marginBottom: '4px',
  },
  kpiRow: {
    display: 'flex',
    ...shorthands.gap('12px'),
    flexWrap: 'wrap',
  },
  kpiTile: {
    flex: 1,
    minWidth: '180px',
    background: 'linear-gradient(135deg, #FF9800 0%, #E65100 100%)',
    color: '#fff',
    borderRadius: '14px',
    ...shorthands.padding('16px', '18px'),
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('14px'),
    boxShadow: '0 4px 18px rgba(230,81,0,0.25)',
  },
  kpiTileMoney: {
    background: 'linear-gradient(135deg, #5E35B1 0%, #311B92 100%)',
    boxShadow: '0 4px 18px rgba(94,53,177,0.3)',
  },
  kpiValue: { fontSize: '28px', fontWeight: 800, lineHeight: 1 },
  kpiLabel: { fontSize: '12px', opacity: 0.9, fontWeight: 600 },
  approvalGroup: {
    marginBottom: '8px',
  },
  actionRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    ...shorthands.gap('8px'),
    marginTop: '-6px',
    marginBottom: '14px',
    paddingRight: '6px',
  },
  approveBtn: {
    backgroundColor: '#2E7D32 !important',
    border: '1px solid #1B5E20 !important',
    color: '#fff !important',
    ':hover': {
      backgroundColor: '#1B5E20 !important',
    },
  },
  rejectBtn: {
    color: '#B71C1C !important',
    border: '1px solid #FFCDD2 !important',
    backgroundColor: '#FFFFFF !important',
    ':hover': {
      backgroundColor: '#FFEBEE !important',
    },
  },
  empty: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    ...shorthands.padding('40px'),
    textAlign: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.04)',
  },
});

export function Approvals() {
  const styles = useStyles();
  const [me, setMe] = useState<SystemUser | null>(null);
  const [items, setItems] = useState<Praise[] | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    data.getMe().then(setMe).catch(() => undefined);
    data.listRewards().then(setRewards).catch(() => undefined);
  }, []);

  const refresh = () => {
    if (!me) return;
    setItems(null);
    data
      .listPendingApprovalsFor(me.systemuserid)
      .then((items) => {
        data.populateUserNames(items);
        setItems(items);
      })
      .catch(() => setItems([]));
  };

  useEffect(refresh, [me]);

  const rewardLookup = useMemo(() => {
    const m = new Map(rewards.map((r) => [r.pr_rewardcatalogid, r]));
    return (id: string) => {
      const r = m.get(id);
      return r ? { name: r.pr_name, description: r.pr_description } : undefined;
    };
  }, [rewards]);

  async function decide(id: string, approve: boolean) {
    setBusy(id);
    try {
      await data.updatePraiseStatus(
        id,
        approve ? PRAISE_STATUS.Approved : PRAISE_STATUS.Rejected,
      );
      refresh();
    } finally {
      setBusy(null);
    }
  }

  if (!me) return <Spinner label="Loading…" />;
  if (!items) return <Spinner label="Loading approvals…" />;

  const totalAtRisk = items.reduce((s, p) => s + (p.pr_rewardvaluesnapshotusd ?? 0), 0);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <IconBadge
          Icon={ClockRegular}
          bg="linear-gradient(135deg, #FF9800, #E65100)"
          size={44}
          iconSize={22}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Title2>Approvals</Title2>
          <Caption1 style={{ color: '#90A4AE' }}>
            Pending recognition from your direct reports
          </Caption1>
        </div>
      </div>

      <div className={styles.kpiRow}>
        <div className={styles.kpiTile}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ClockRegular fontSize={22} primaryFill="#fff" />
          </div>
          <div>
            <div className={styles.kpiLabel}>Pending requests</div>
            <div className={styles.kpiValue}>{items.length}</div>
          </div>
        </div>
        <div className={`${styles.kpiTile} ${styles.kpiTileMoney}`}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <WalletRegular fontSize={22} primaryFill="#fff" />
          </div>
          <div>
            <div className={styles.kpiLabel}>Awaiting your sign-off</div>
            <div className={styles.kpiValue}>${totalAtRisk.toFixed(0)}</div>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>✅</div>
          <Title2>All clear</Title2>
          <Body1 style={{ color: '#90A4AE', marginTop: '8px' }}>
            Nothing pending. Nice work.
          </Body1>
        </div>
      ) : (
        items.map((p) => (
          <div key={p.pr_praiseid} className={styles.approvalGroup}>
            <PraiseCard praise={p} rewardLookup={rewardLookup} />
            <div className={styles.actionRow}>
              <Button
                className={styles.rejectBtn}
                icon={<DismissCircleRegular />}
                disabled={busy === p.pr_praiseid}
                onClick={() => decide(p.pr_praiseid, false)}
              >
                Reject
              </Button>
              <Button
                className={styles.approveBtn}
                icon={<CheckmarkCircleRegular />}
                disabled={busy === p.pr_praiseid}
                onClick={() => decide(p.pr_praiseid, true)}
              >
                {busy === p.pr_praiseid ? 'Saving…' : 'Approve'}
              </Button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
