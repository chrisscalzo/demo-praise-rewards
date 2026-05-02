import { useEffect, useState } from 'react';
import {
  Body1,
  Caption1,
  makeStyles,
  shorthands,
  Tab,
  TabList,
  Title2,
  tokens,
  type SelectTabData,
  type SelectTabEvent,
} from '@fluentui/react-components';
import { BRANDING } from './branding';
import { getCurrentUser, getRuntimeLabel } from './auth';
import { Feed } from './screens/Feed';
import { GivePraise } from './screens/GivePraise';
import { MyPraise } from './screens/MyPraise';
import { Insights } from './screens/Insights';
import { Approvals } from './screens/Approvals';

type ScreenKey = 'feed' | 'give' | 'mine' | 'insights' | 'approvals';

const useStyles = makeStyles({
  shell: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  header: {
    backgroundColor: BRANDING.primaryColor,
    color: '#fff',
    ...shorthands.padding('16px', '24px'),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerInner: { display: 'flex', flexDirection: 'column' },
  tabs: { backgroundColor: tokens.colorNeutralBackground1, ...shorthands.padding('8px', '16px') },
  main: { ...shorthands.padding('16px', '24px'), flex: 1 },
  signInWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    ...shorthands.gap('12px'),
  },
});

export function App() {
  const styles = useStyles();
  const [tab, setTab] = useState<ScreenKey>('feed');
  const [userLabel, setUserLabel] = useState<string>('Loading...');
  const [error, setError] = useState<string | null>(null);
  const runtime = getRuntimeLabel();

  useEffect(() => {
    (async () => {
      try {
        const currentUser = await getCurrentUser();
        const name = currentUser.fullName || currentUser.userPrincipalName || 'Current user';
        setUserLabel(name);
      } catch (e) {
        setUserLabel(runtime === 'powerapps' ? 'Power Apps user' : 'Demo user');
        if (runtime === 'powerapps') setError(String(e));
      }
    })();
  }, [runtime]);

  const onTab = (_e: SelectTabEvent, d: SelectTabData) => setTab(d.value as ScreenKey);

  return (
    <div className={styles.shell}>
      <div className={styles.header}>
        <div className={styles.headerInner}>
          <Title2 style={{ color: '#fff' }}>{BRANDING.appName}</Title2>
          <Caption1 style={{ color: '#fff' }}>{BRANDING.tagline}</Caption1>
        </div>
        <div>
          <Caption1 style={{ color: '#fff', marginRight: 12 }}>
            {runtime === 'powerapps' ? userLabel : 'Demo mode'}
          </Caption1>
        </div>
      </div>
      {error && (
        <div style={{ padding: '8px 24px' }}>
          <Body1 style={{ color: '#B71C1C' }}>{error}</Body1>
        </div>
      )}
      <div className={styles.tabs}>
        <TabList selectedValue={tab} onTabSelect={onTab}>
          <Tab value="feed">For You</Tab>
          <Tab value="give">Give Praise</Tab>
          <Tab value="mine">My Praise</Tab>
          <Tab value="insights">Insights</Tab>
          <Tab value="approvals">Approvals</Tab>
        </TabList>
      </div>
      <div className={styles.main}>
        {tab === 'feed' && <Feed />}
        {tab === 'give' && <GivePraise />}
        {tab === 'mine' && <MyPraise />}
        {tab === 'insights' && <Insights />}
        {tab === 'approvals' && <Approvals />}
      </div>
    </div>
  );
}