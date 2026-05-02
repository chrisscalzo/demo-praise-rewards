import { useEffect, useMemo, useState } from 'react';
import { Body1, Button, Caption1, Spinner, Title2, makeStyles, shorthands } from '@fluentui/react-components';
import { HeartPulseRegular } from '@fluentui/react-icons';
import * as data from '../dataClient';
import { PraiseCard } from '../components/PraiseCard';
import { IconBadge } from '../visuals';
import type { Praise, Reward } from '../dataverse';
import { currentPeriod } from '../approval';

const PAGE = 10;

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    ...shorthands.gap('16px'),
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shorthands.gap('12px'),
    marginBottom: '4px',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    ...shorthands.gap('14px'),
  },
  countPill: {
    background: 'linear-gradient(135deg, #D81B60 0%, #880E4F 100%)',
    color: '#fff',
    fontWeight: 700,
    fontSize: '13px',
    padding: '6px 14px',
    borderRadius: '999px',
    boxShadow: '0 2px 8px rgba(216,27,96,0.3)',
  },
  empty: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    ...shorthands.padding('40px'),
    textAlign: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 14px rgba(0,0,0,0.04)',
  },
  loadMore: {
    alignSelf: 'center',
    marginTop: '8px',
  },
});

export function Feed() {
  const styles = useStyles();
  const [items, setItems] = useState<Praise[] | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [shown, setShown] = useState(PAGE);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    data.listFeed().then((items) => {
      data.populateUserNames(items);
      setItems(items);
    }).catch((e) => setError(String(e)));
    data.listRewards().then(setRewards).catch(() => undefined);
  }, []);

  const rewardLookup = useMemo(() => {
    const m = new Map(rewards.map((r) => [r.pr_rewardcatalogid, r]));
    return (id: string) => {
      const r = m.get(id);
      return r ? { name: r.pr_name, description: r.pr_description } : undefined;
    };
  }, [rewards]);

  const periodCount = useMemo(() => {
    if (!items) return 0;
    const p = currentPeriod();
    return items.filter((i) => i.pr_period === p).length;
  }, [items]);

  if (error) return <Body1 style={{ color: '#B71C1C' }}>{error}</Body1>;
  if (!items) return <Spinner label="Loading feed…" />;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <IconBadge
            Icon={HeartPulseRegular}
            bg="linear-gradient(135deg, #D81B60, #880E4F)"
            size={44}
            iconSize={22}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <Title2>For You</Title2>
            <Caption1 style={{ color: '#90A4AE' }}>
              {items.length} recognitions · {periodCount} this period
            </Caption1>
          </div>
        </div>
        <div className={styles.countPill}>{items.length}</div>
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎉</div>
          <Title2>No praise yet</Title2>
          <Body1 style={{ color: '#90A4AE', marginTop: '8px' }}>
            Be the first to recognize someone on your team.
          </Body1>
        </div>
      ) : (
        <>
          {items.slice(0, shown).map((p) => (
            <PraiseCard key={p.pr_praiseid} praise={p} rewardLookup={rewardLookup} />
          ))}
          {shown < items.length && (
            <Button className={styles.loadMore} onClick={() => setShown((s) => s + PAGE)}>
              Load more ({items.length - shown})
            </Button>
          )}
        </>
      )}
    </div>
  );
}
