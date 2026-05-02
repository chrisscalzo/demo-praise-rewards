import { useEffect, useMemo, useState } from 'react';
import {
  Body1,
  Caption1,
  Spinner,
  Tab,
  TabList,
  Title2,
  makeStyles,
  shorthands,
  type SelectTabData,
  type SelectTabEvent,
} from '@fluentui/react-components';
import { GiftRegular, SendRegular } from '@fluentui/react-icons';
import * as data from '../dataClient';
import { PraiseCard } from '../components/PraiseCard';
import { Avatar, IconBadge } from '../visuals';
import type { Praise, Reward, SystemUser } from '../dataverse';

const useStyles = makeStyles({
  container: { display: 'flex', flexDirection: 'column', ...shorthands.gap('16px') },
  header: {
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('14px'),
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    ...shorthands.padding('16px', '20px'),
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.04)',
  },
  statRow: {
    display: 'flex',
    ...shorthands.gap('12px'),
    flexWrap: 'wrap',
  },
  statTile: {
    flex: 1,
    minWidth: '160px',
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    ...shorthands.padding('14px', '16px'),
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.04)',
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('12px'),
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 800,
    lineHeight: 1,
  },
  empty: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    ...shorthands.padding('40px'),
    textAlign: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.04)',
  },
});

export function MyPraise() {
  const styles = useStyles();
  const [tab, setTab] = useState<'given' | 'received'>('received');
  const [me, setMe] = useState<SystemUser | null>(null);
  const [given, setGiven] = useState<Praise[] | null>(null);
  const [received, setReceived] = useState<Praise[] | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);

  useEffect(() => {
    data.getMe().then(setMe).catch(() => undefined);
    data.listRewards().then(setRewards).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!me) return;
    Promise.all([
      data.listMyGiven(me.systemuserid),
      data.listMyReceived(me.systemuserid),
    ]).then(([g, r]) => {
      data.populateUserNames([...g, ...r]);
      setGiven(g);
      setReceived(r);
    }).catch(() => { setGiven([]); setReceived([]); });
  }, [me]);

  const rewardLookup = useMemo(() => {
    const m = new Map(rewards.map((r) => [r.pr_rewardcatalogid, r]));
    return (id: string) => {
      const r = m.get(id);
      return r ? { name: r.pr_name, description: r.pr_description } : undefined;
    };
  }, [rewards]);

  if (!me) return <Spinner label="Loading…" />;

  const items = tab === 'given' ? given : received;
  const givenCount = given?.length ?? 0;
  const receivedCount = received?.length ?? 0;
  const givenValue =
    given?.reduce((s, p) => s + (p.pr_rewardvaluesnapshotusd ?? 0), 0) ?? 0;
  const receivedValue =
    received?.reduce((s, p) => s + (p.pr_rewardvaluesnapshotusd ?? 0), 0) ?? 0;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Avatar id={me.systemuserid} name={me.fullname} size={56} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Title2>{me.fullname}</Title2>
          <Caption1 style={{ color: '#90A4AE' }}>
            {me.jobtitle ?? 'Teammate'}
          </Caption1>
          <Caption1 style={{ color: '#B0BEC5' }}>{me.internalemailaddress}</Caption1>
        </div>
      </div>

      <div className={styles.statRow}>
        <div className={styles.statTile}>
          <IconBadge
            Icon={SendRegular}
            bg="linear-gradient(135deg, #1976D2, #0D47A1)"
            size={40}
            iconSize={20}
          />
          <div>
            <Caption1 style={{ color: '#90A4AE' }}>Given</Caption1>
            <div className={styles.statValue}>{givenCount}</div>
            {givenValue > 0 && (
              <Caption1 style={{ color: '#1976D2', fontWeight: 600 }}>
                ${givenValue.toFixed(0)} in rewards
              </Caption1>
            )}
          </div>
        </div>
        <div className={styles.statTile}>
          <IconBadge
            Icon={GiftRegular}
            bg="linear-gradient(135deg, #2E7D32, #1B5E20)"
            size={40}
            iconSize={20}
          />
          <div>
            <Caption1 style={{ color: '#90A4AE' }}>Received</Caption1>
            <div className={styles.statValue}>{receivedCount}</div>
            {receivedValue > 0 && (
              <Caption1 style={{ color: '#2E7D32', fontWeight: 600 }}>
                ${receivedValue.toFixed(0)} in rewards
              </Caption1>
            )}
          </div>
        </div>
      </div>

      <TabList
        selectedValue={tab}
        onTabSelect={(_e: SelectTabEvent, d: SelectTabData) => setTab(d.value as 'given' | 'received')}
      >
        <Tab value="received">Received ({receivedCount})</Tab>
        <Tab value="given">Given ({givenCount})</Tab>
      </TabList>

      <div>
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <div className={styles.empty}>
            <div style={{ fontSize: '40px', marginBottom: '8px' }}>
              {tab === 'given' ? '✨' : '🌟'}
            </div>
            <Body1 style={{ color: '#90A4AE' }}>
              {tab === 'given'
                ? 'You haven’t given any recognition yet.'
                : 'No recognition received yet.'}
            </Body1>
          </div>
        ) : (
          items.map((p) => <PraiseCard key={p.pr_praiseid} praise={p} rewardLookup={rewardLookup} />)
        )}
      </div>
    </div>
  );
}
