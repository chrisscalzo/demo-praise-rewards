/**
 * Lightweight in-memory demo data so the UI is reviewable
 * before Dataverse provisioning runs in the morning.
 *
 * Activated when `VITE_CLIENT_ID` is empty.
 */
import type { Praise, Reward, SystemUser } from './dataverse';
import { PRAISE_STATUS } from './branding';

export const DEMO_USERS: SystemUser[] = [
  { systemuserid: 'u1', fullname: 'Marcus Williams',  internalemailaddress: 'marcus.williams@contoso.demo',  jobtitle: 'Floor Associate',        _parentsystemuserid_value: 'u4' },
  { systemuserid: 'u2', fullname: 'Priya Kapoor',     internalemailaddress: 'priya.kapoor@contoso.demo',     jobtitle: 'Visual Merchandiser',    _parentsystemuserid_value: 'u4' },
  { systemuserid: 'u3', fullname: 'Jordan Lee',       internalemailaddress: 'jordan.lee@contoso.demo',       jobtitle: 'Stock Associate',        _parentsystemuserid_value: 'u5' },
  { systemuserid: 'u4', fullname: 'Sam Williams',     internalemailaddress: 'sam.williams@contoso.demo',     jobtitle: 'Shift Lead',             _parentsystemuserid_value: 'u5' },
  { systemuserid: 'u5', fullname: 'Robin Torres',     internalemailaddress: 'robin.torres@contoso.demo',     jobtitle: 'Asst. Store Manager',    _parentsystemuserid_value: 'u6' },
  { systemuserid: 'u6', fullname: 'Morgan Hayes',     internalemailaddress: 'morgan.hayes@contoso.demo',     jobtitle: 'Store Manager',          _parentsystemuserid_value: null },
  { systemuserid: 'u7', fullname: 'DeShawn Mitchell', internalemailaddress: 'deshawn.mitchell@contoso.demo', jobtitle: 'Floor Associate',        _parentsystemuserid_value: 'u4' },
  { systemuserid: 'u8', fullname: 'Aisha Roberts',    internalemailaddress: 'aisha.roberts@contoso.demo',    jobtitle: 'Floor Lead',             _parentsystemuserid_value: 'u4' },
];

export const DEMO_REWARDS: Reward[] = [
  { pr_rewardcatalogid: 'r1', pr_name: 'Crew Coffee Run',   pr_valueusd: 10,  pr_active: true, pr_description: 'Grab coffees for the whole shift — your treat, Contoso\'s bill.', pr_imageurl: 'https://placehold.co/200x200?text=Coffee' },
  { pr_rewardcatalogid: 'r2', pr_name: 'Contoso Gift Card $25', pr_valueusd: 25,  pr_active: true, pr_description: '$25 Contoso gift card — shop the latest styles on us.', pr_imageurl: 'https://placehold.co/200x200?text=Contoso+%2425' },
  { pr_rewardcatalogid: 'r3', pr_name: 'Merch Credit',      pr_valueusd: 30,  pr_active: true, pr_description: 'Extra $30 merchandise credit on top of your standard employee discount.', pr_imageurl: 'https://placehold.co/200x200?text=Merch' },
  { pr_rewardcatalogid: 'r4', pr_name: 'Team Lunch',        pr_valueusd: 40,  pr_active: true, pr_description: 'Catered lunch for your shift crew — pizza, subs, whatever the team wants.', pr_imageurl: 'https://placehold.co/200x200?text=Lunch' },
  { pr_rewardcatalogid: 'r5', pr_name: 'Contoso Gift Card $50', pr_valueusd: 50,  pr_active: true, pr_description: '$50 Contoso gift card — a full outfit on us.', pr_imageurl: 'https://placehold.co/200x200?text=Contoso+%2450' },
  { pr_rewardcatalogid: 'r6', pr_name: 'Style Session',     pr_valueusd: 75,  pr_active: true, pr_description: 'One-on-one styling session with our visual team plus $50 in merchandise credit.', pr_imageurl: 'https://placehold.co/200x200?text=Style' },
  { pr_rewardcatalogid: 'r7', pr_name: 'Wellness Day',      pr_valueusd: 75,  pr_active: true, pr_description: 'A day off + $75 spa or fitness voucher. You\'ve earned the rest.', pr_imageurl: 'https://placehold.co/200x200?text=Wellness' },
  { pr_rewardcatalogid: 'r8', pr_name: 'Contoso HQ Experience', pr_valueusd: 100, pr_active: true, pr_description: 'VIP invite to a Contoso HQ brand event, seasonal preview, or store-leader offsite.', pr_imageurl: 'https://placehold.co/200x200?text=HQ' },
];

export const ME_ID = 'u4';

const now = new Date();
function dt(daysAgo: number): string {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString();
}
function period(daysAgo: number): string {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

const cats = [100000000, 100000001, 100000002, 100000003, 100000004, 100000005];

function buildPraise(args: {
  id: string;
  senderIdx: number;
  recipientIdx: number;
  rewardIdx: number | null;
  category: number;
  status: number;
  daysAgo: number;
  message: string;
}): Praise {
  const sender = DEMO_USERS[args.senderIdx];
  const recipient = DEMO_USERS[args.recipientIdx];
  const reward = args.rewardIdx !== null ? DEMO_REWARDS[args.rewardIdx] : null;
  const value = reward ? reward.pr_valueusd : 0;
  // Approver = sender's manager when reward needs approval; null otherwise.
  const approverId = value > 10 ? sender._parentsystemuserid_value ?? null : null;
  return {
    pr_praiseid: args.id,
    pr_name: `${sender.fullname} → ${recipient.fullname}`,
    pr_message: args.message,
    pr_category: args.category,
    pr_status: args.status,
    pr_period: period(args.daysAgo),
    pr_rewardvaluesnapshotusd: value,
    _pr_senderid_value: sender.systemuserid,
    _pr_recipientid_value: recipient.systemuserid,
    _pr_approverid_value: approverId,
    _pr_rewardid_value: reward?.pr_rewardcatalogid ?? null,
    createdon: dt(args.daysAgo),
  };
}

// Hand-tuned demo dataset for Contoso retail demo.
// User indices (0-based into DEMO_USERS): 0=Marcus, 1=Priya, 2=Jordan, 3=Sam(ME),
// 4=Robin, 5=Morgan, 6=DeShawn, 7=Aisha.
// Reward indices (0-based into DEMO_REWARDS): 0=Crew Coffee $10, 1=Contoso Gift Card $25,
// 2=Merch Credit $30, 3=Team Lunch $40, 4=Contoso Gift Card $50, 5=Style Session $75,
// 6=Wellness Day $75, 7=Contoso HQ Experience $100.
// Sam (u4) is ME_ID. Users 0,1,6,7 report to Sam → their high-value praises queue to Sam.
const PRAISE_SEEDS: Array<Parameters<typeof buildPraise>[0]> = [
  // ===== Pending approvals for Sam (u4, Shift Lead) =====
  {
    id: 'p1', senderIdx: 0, recipientIdx: 6, rewardIdx: 4, // Marcus -> DeShawn, Contoso Gift Card $50
    category: cats[2], status: PRAISE_STATUS.Pending, daysAgo: 0,
    message: 'That guest came back asking specifically for you. You turned a messy return into a five-star review.',
  },
  {
    id: 'p2', senderIdx: 1, recipientIdx: 7, rewardIdx: 1, // Priya -> Aisha, Contoso Gift Card $25
    category: cats[1], status: PRAISE_STATUS.Pending, daysAgo: 1,
    message: 'You rebuilt the denim wall mid-shift and sell-through jumped 30% by close. Guests kept touching it.',
  },
  {
    id: 'p3', senderIdx: 6, recipientIdx: 0, rewardIdx: 2, // DeShawn -> Marcus, Merch Credit $30
    category: cats[0], status: PRAISE_STATUS.Pending, daysAgo: 1,
    message: 'You trained both new hires this week and they\'re already fitting-room certified on day three.',
  },
  {
    id: 'p4', senderIdx: 7, recipientIdx: 1, rewardIdx: 5, // Aisha -> Priya, Style Session $75
    category: cats[4], status: PRAISE_STATUS.Pending, daysAgo: 2,
    message: 'Your spring floor set looked like it came straight out of the brand look book. Three guests photographed the window.',
  },
  {
    id: 'p5', senderIdx: 0, recipientIdx: 7, rewardIdx: 7, // Marcus -> Aisha, Contoso HQ Experience $100
    category: cats[3], status: PRAISE_STATUS.Pending, daysAgo: 3,
    message: 'You ran the floor during the DM walkthrough and the feedback was outstanding. Real leadership.',
  },

  // ===== Recent auto-approved / approved / delivered =====
  {
    id: 'p6', senderIdx: 3, recipientIdx: 0, rewardIdx: 0, // Sam -> Marcus, Crew Coffee $10
    category: cats[5], status: PRAISE_STATUS.AutoApproved, daysAgo: 0,
    message: 'You held a hostile guest interaction with complete composure and turned it into a positive outcome. That\'s Contoso.',
  },
  {
    id: 'p7', senderIdx: 3, recipientIdx: 1, rewardIdx: 0, // Sam -> Priya, Crew Coffee $10
    category: cats[0], status: PRAISE_STATUS.AutoApproved, daysAgo: 2,
    message: 'You brought great energy to the floor set night — everyone was moving faster and the result was our best visual in months.',
  },
  {
    id: 'p8', senderIdx: 1, recipientIdx: 2, rewardIdx: null, // Priya -> Jordan, no reward
    category: cats[2], status: PRAISE_STATUS.AutoApproved, daysAgo: 3,
    message: 'You spotted the shrinkage discrepancy before the district audit. Eagle eyes and cool head.',
  },
  {
    id: 'p9', senderIdx: 4, recipientIdx: 2, rewardIdx: 1, // Robin -> Jordan, Contoso Gift Card $25
    category: cats[1], status: PRAISE_STATUS.Approved, daysAgo: 4,
    message: 'Your idea to re-sequence the clearance rack by size cut fitting room trips in half. Simple, big result.',
  },
  {
    id: 'p10', senderIdx: 0, recipientIdx: 6, rewardIdx: null, // Marcus -> DeShawn, no reward
    category: cats[0], status: PRAISE_STATUS.AutoApproved, daysAgo: 5,
    message: 'You spent your break helping a new hire understand the size run system. That\'s what makes a great store.',
  },
  {
    id: 'p11', senderIdx: 3, recipientIdx: 6, rewardIdx: 0, // Sam -> DeShawn, Crew Coffee $10
    category: cats[3], status: PRAISE_STATUS.AutoApproved, daysAgo: 6,
    message: 'You stepped up to open solo when the morning lead called out. Everything was perfect when I arrived.',
  },
  {
    id: 'p12', senderIdx: 6, recipientIdx: 7, rewardIdx: 0, // DeShawn -> Aisha, Crew Coffee $10
    category: cats[0], status: PRAISE_STATUS.AutoApproved, daysAgo: 7,
    message: 'You noticed the fitting room call light had been on 8 minutes and acted before anyone else saw it.',
  },
  {
    id: 'p13', senderIdx: 7, recipientIdx: 0, rewardIdx: 1, // Aisha -> Marcus, Contoso Gift Card $25
    category: cats[5], status: PRAISE_STATUS.Delivered, daysAgo: 8,
    message: 'You closed a $420 denim purchase by listening to exactly what the guest needed. Style sense AND sales sense.',
  },
  {
    id: 'p14', senderIdx: 1, recipientIdx: 0, rewardIdx: 2, // Priya -> Marcus, Merch Credit $30
    category: cats[4], status: PRAISE_STATUS.Delivered, daysAgo: 10,
    message: 'You coordinated the entire truck unload, sorted by section, got everything to the floor, AND closed on time.',
  },
  {
    id: 'p15', senderIdx: 4, recipientIdx: 3, rewardIdx: 4, // Robin -> Sam, Contoso Gift Card $50
    category: cats[3], status: PRAISE_STATUS.Approved, daysAgo: 11,
    message: 'Your 1:1s with the floor team have changed how they think about guest-first service. That\'s coaching.',
  },
  {
    id: 'p16', senderIdx: 5, recipientIdx: 4, rewardIdx: 6, // Morgan -> Robin, Wellness Day $75
    category: cats[3], status: PRAISE_STATUS.Approved, daysAgo: 13,
    message: 'You carried the store through two understaffed weekends and hit comp goals both times. Remarkable.',
  },
  {
    id: 'p17', senderIdx: 5, recipientIdx: 3, rewardIdx: 6, // Morgan -> Sam, Wellness Day $75
    category: cats[3], status: PRAISE_STATUS.Delivered, daysAgo: 14,
    message: 'You\'ve held this team together through the busiest season we\'ve had. Take a real day off — you\'ve earned it.',
  },
  {
    id: 'p18', senderIdx: 0, recipientIdx: 1, rewardIdx: null, // Marcus -> Priya, no reward
    category: cats[1], status: PRAISE_STATUS.AutoApproved, daysAgo: 16,
    message: 'Your new arrivals display stopped traffic outside the store. Three guests mentioned it before saying hello.',
  },
  {
    id: 'p19', senderIdx: 2, recipientIdx: 1, rewardIdx: 1, // Jordan -> Priya, Contoso Gift Card $25
    category: cats[2], status: PRAISE_STATUS.Approved, daysAgo: 18,
    message: 'You held a hostile guest interaction with patience and turned it into a five-star comment card.',
  },
  {
    id: 'p20', senderIdx: 3, recipientIdx: 7, rewardIdx: null, // Sam -> Aisha, no reward
    category: cats[5], status: PRAISE_STATUS.AutoApproved, daysAgo: 20,
    message: 'You always show up early, in dress code, smiling. That sets the tone for everyone around you every shift.',
  },
  {
    id: 'p21', senderIdx: 6, recipientIdx: 3, rewardIdx: 2, // DeShawn -> Sam, Merch Credit $30
    category: cats[3], status: PRAISE_STATUS.Approved, daysAgo: 22,
    message: 'You ran the shift manager brief while the manager was on a district call. You were born for leadership.',
  },
  {
    id: 'p22', senderIdx: 1, recipientIdx: 6, rewardIdx: 0, // Priya -> DeShawn, Crew Coffee $10
    category: cats[0], status: PRAISE_STATUS.AutoApproved, daysAgo: 24,
    message: 'You rebuilt the line-busting flow at the registers during the weekend rush. Guest wait comments dropped to zero.',
  },
  {
    id: 'p23', senderIdx: 7, recipientIdx: 2, rewardIdx: 0, // Aisha -> Jordan, Crew Coffee $10
    category: cats[2], status: PRAISE_STATUS.AutoApproved, daysAgo: 28,
    message: 'You caught the inventory miscounts on the denim transfer before it became a variance problem. $2k saved.',
  },
  {
    id: 'p24', senderIdx: 0, recipientIdx: 3, rewardIdx: null, // Marcus -> Sam, no reward
    category: cats[3], status: PRAISE_STATUS.AutoApproved, daysAgo: 32,
    message: 'You make this store a place people want to work. Thanks for the trust and honest feedback.',
  },
];

export const DEMO_PRAISE: Praise[] = PRAISE_SEEDS.map(buildPraise);

export const isOffline = () => !import.meta.env.VITE_CLIENT_ID;

export function userName(id?: string | null): string {
  if (!id) return '—';
  return DEMO_USERS.find((u) => u.systemuserid === id)?.fullname ?? id;
}
