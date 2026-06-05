import type { CSSProperties } from 'react';
import {
  PeopleTeamRegular,
  LightbulbRegular,
  HeartRegular,
  TrophyRegular,
  RocketRegular,
  StarRegular,
  GiftRegular,
  DrinkCoffeeRegular,
  FoodRegular,
  FoodPizzaRegular,
  BookRegular,
  ShoppingBagRegular,
  MoviesAndTvRegular,
  TicketDiagonalRegular,
  LeafOneRegular,
  CheckmarkCircleFilled,
  ClockRegular,
  ErrorCircleRegular,
  SendRegular,
  type FluentIcon,
} from '@fluentui/react-icons';
import { BRANDING, PRAISE_CATEGORIES, PRAISE_STATUS } from './branding';
import type { Reward } from './dataverse';

export type IconComponent = FluentIcon;

export type CategoryConfig = {
  value: number;
  label: string;
  gradient: string;
  pastel: string;
  iconBg: string;
  glowColor: string;
  Icon: IconComponent;
  tagline: string;
};

const CATEGORY_BY_VALUE: Record<number, Omit<CategoryConfig, 'value' | 'label'>> = {
  100000000: {
    gradient: 'linear-gradient(135deg, #1976D2 0%, #0D47A1 100%)',
    pastel: '#E3F2FD',
    iconBg: '#1565C0',
    glowColor: '#42A5F5',
    Icon: PeopleTeamRegular,
    tagline: 'Better together',
  },
  100000001: {
    gradient: 'linear-gradient(135deg, #F9A825 0%, #FF6F00 100%)',
    pastel: '#FFF8E1',
    iconBg: '#EF6C00',
    glowColor: '#FFB74D',
    Icon: LightbulbRegular,
    tagline: 'Better every shift',
  },
  100000002: {
    gradient: 'linear-gradient(135deg, #D81B60 0%, #880E4F 100%)',
    pastel: '#FCE4EC',
    iconBg: '#AD1457',
    glowColor: '#F06292',
    Icon: HeartRegular,
    tagline: 'Guests come first',
  },
  100000003: {
    gradient: 'linear-gradient(135deg, #C62828 0%, #7F0000 100%)',
    pastel: '#FFEBEE',
    iconBg: '#B71C1C',
    glowColor: '#EF9A9A',
    Icon: TrophyRegular,
    tagline: 'Lead the way',
  },
  100000004: {
    gradient: 'linear-gradient(135deg, #7B1FA2 0%, #4A148C 100%)',
    pastel: '#F3E5F5',
    iconBg: '#6A1B9A',
    glowColor: '#CE93D8',
    Icon: RocketRegular,
    tagline: 'Beyond the job',
  },
  100000005: {
    gradient: 'linear-gradient(135deg, #00897B 0%, #004D40 100%)',
    pastel: '#E0F2F1',
    iconBg: '#00695C',
    glowColor: '#80CBC4',
    Icon: StarRegular,
    tagline: 'Contoso through and through',
  },
};

export function getCategoryConfig(value: number): CategoryConfig {
  const meta = CATEGORY_BY_VALUE[value];
  const label = PRAISE_CATEGORIES.find((c) => c.value === value)?.label ?? 'Recognition';
  if (meta) return { value, label, ...meta };
  return {
    value,
    label,
    gradient: 'linear-gradient(135deg, #455A64 0%, #263238 100%)',
    pastel: '#ECEFF1',
    iconBg: '#37474F',
    glowColor: '#90A4AE',
    Icon: StarRegular,
    tagline: '',
  };
}

export const ALL_CATEGORIES: CategoryConfig[] = PRAISE_CATEGORIES.map((c) =>
  getCategoryConfig(c.value),
);

export type RewardVisual = {
  gradient: string;
  iconBg: string;
  pastel: string;
  glowColor: string;
  Icon: IconComponent;
};

const REWARD_VISUAL_MAP: Array<{ keywords: string[] } & RewardVisual> = [
  {
    keywords: ['coffee', 'tea', 'drink'],
    Icon: DrinkCoffeeRegular,
    gradient: 'linear-gradient(135deg, #8D6E63 0%, #3E2723 100%)',
    pastel: '#EFEBE9',
    iconBg: '#5D4037',
    glowColor: '#A1887F',
  },
  {
    keywords: ['lunch', 'pizza'],
    Icon: FoodPizzaRegular,
    gradient: 'linear-gradient(135deg, #FF7043 0%, #BF360C 100%)',
    pastel: '#FBE9E7',
    iconBg: '#E64A19',
    glowColor: '#FFAB91',
  },
  {
    keywords: ['book', 'read', 'bookworm', 'library'],
    Icon: BookRegular,
    gradient: 'linear-gradient(135deg, #00838F 0%, #006064 100%)',
    pastel: '#E0F7FA',
    iconBg: '#00838F',
    glowColor: '#4DD0E1',
  },
  {
    keywords: ['marketplace', 'shop', 'shopping', 'mall', 'store', 'contoso gift', 'gift card', 'merch', 'credit', 'spree'],
    Icon: ShoppingBagRegular,
    gradient: 'linear-gradient(135deg, #5E35B1 0%, #311B92 100%)',
    pastel: '#EDE7F6',
    iconBg: '#512DA8',
    glowColor: '#9575CD',
  },
  {
    keywords: ['movie', 'film', 'streaming', 'cinema', 'tv', 'show'],
    Icon: MoviesAndTvRegular,
    gradient: 'linear-gradient(135deg, #303F9F 0%, #1A237E 100%)',
    pastel: '#E8EAF6',
    iconBg: '#283593',
    glowColor: '#7986CB',
  },
  {
    keywords: ['dinner', 'restaurant', 'meal', 'date'],
    Icon: FoodRegular,
    gradient: 'linear-gradient(135deg, #C2185B 0%, #880E4F 100%)',
    pastel: '#FCE4EC',
    iconBg: '#AD1457',
    glowColor: '#F48FB1',
  },
  {
    keywords: ['wellness', 'spa', 'fitness', 'health', 'yoga', 'gym', 'style', 'styling', 'fashion', 'session'],
    Icon: LeafOneRegular,
    gradient: 'linear-gradient(135deg, #43A047 0%, #1B5E20 100%)',
    pastel: '#E8F5E9',
    iconBg: '#2E7D32',
    glowColor: '#81C784',
  },
  {
    keywords: ['experience', 'voucher', 'ticket', 'event', 'concert', 'adventure', 'hq', 'vip', 'invite'],
    Icon: TicketDiagonalRegular,
    gradient: 'linear-gradient(135deg, #FFB300 0%, #E65100 100%)',
    pastel: '#FFF8E1',
    iconBg: '#F57C00',
    glowColor: '#FFD54F',
  },
];

const REWARD_FALLBACK: RewardVisual = {
  gradient: 'linear-gradient(135deg, #455A64 0%, #263238 100%)',
  pastel: '#ECEFF1',
  iconBg: '#37474F',
  glowColor: '#90A4AE',
  Icon: GiftRegular,
};

export function getRewardVisualByName(name: string, description?: string): RewardVisual {
  const text = `${name ?? ''} ${description ?? ''}`.toLowerCase();
  for (const entry of REWARD_VISUAL_MAP) {
    if (entry.keywords.some((k) => text.includes(k))) return entry;
  }
  return REWARD_FALLBACK;
}

export function getRewardVisual(reward: Reward): RewardVisual {
  return getRewardVisualByName(reward.pr_name, reward.pr_description);
}

export type ApprovalTier = {
  label: string;
  bg: string;
  fg: string;
};

export function getApprovalTier(valueusd: number): ApprovalTier {
  if (valueusd <= BRANDING.autoApproveThresholdUSD) {
    return { label: '⚡ Instant', bg: '#E8F5E9', fg: '#2E7D32' };
  }
  if (valueusd <= 30) {
    return { label: '📋 Approval', bg: '#E1F5FE', fg: '#0277BD' };
  }
  return { label: '👑 Premium', bg: '#FFF8E1', fg: '#E65100' };
}

export type StatusVisual = {
  label: string;
  bg: string;
  fg: string;
  Icon: IconComponent;
};

export function getStatusVisual(status: number): StatusVisual {
  switch (status) {
    case PRAISE_STATUS.AutoApproved:
      return { label: 'Auto-approved', bg: '#E8F5E9', fg: '#1B5E20', Icon: CheckmarkCircleFilled };
    case PRAISE_STATUS.Approved:
      return { label: 'Approved', bg: '#E3F2FD', fg: '#0D47A1', Icon: CheckmarkCircleFilled };
    case PRAISE_STATUS.Pending:
      return { label: 'Pending', bg: '#FFF3E0', fg: '#E65100', Icon: ClockRegular };
    case PRAISE_STATUS.Rejected:
      return { label: 'Rejected', bg: '#FFEBEE', fg: '#B71C1C', Icon: ErrorCircleRegular };
    case PRAISE_STATUS.Delivered:
      return { label: 'Delivered', bg: '#F3E5F5', fg: '#4A148C', Icon: SendRegular };
    default:
      return { label: 'Unknown', bg: '#ECEFF1', fg: '#37474F', Icon: ClockRegular };
  }
}

const AVATAR_PALETTE = [
  { bg: 'linear-gradient(135deg, #1976D2, #0D47A1)' },
  { bg: 'linear-gradient(135deg, #D81B60, #880E4F)' },
  { bg: 'linear-gradient(135deg, #2E7D32, #1B5E20)' },
  { bg: 'linear-gradient(135deg, #F57C00, #BF360C)' },
  { bg: 'linear-gradient(135deg, #6A1B9A, #311B92)' },
  { bg: 'linear-gradient(135deg, #00838F, #006064)' },
  { bg: 'linear-gradient(135deg, #C62828, #7F0000)' },
  { bg: 'linear-gradient(135deg, #455A64, #263238)' },
];

function hashIndex(seed: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h) % mod;
}

export function getAvatarStyle(id: string): { background: string } {
  return { background: AVATAR_PALETTE[hashIndex(id, AVATAR_PALETTE.length)].bg };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface AvatarProps {
  id: string;
  name: string;
  size?: number;
  style?: CSSProperties;
}

export function Avatar({ id, name, size = 40, style }: AvatarProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontWeight: 700,
        fontSize: size * 0.38,
        flexShrink: 0,
        boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
        ...getAvatarStyle(id),
        ...style,
      }}
    >
      {getInitials(name)}
    </div>
  );
}

interface ChipProps {
  bg: string;
  fg: string;
  Icon?: IconComponent;
  children: React.ReactNode;
  size?: 'sm' | 'md';
}

export function Chip({ bg, fg, Icon, children, size = 'md' }: ChipProps) {
  const isSm = size === 'sm';
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSm ? '4px' : '6px',
        padding: isSm ? '3px 8px' : '4px 10px',
        borderRadius: '999px',
        background: bg,
        color: fg,
        fontSize: isSm ? '11px' : '12px',
        fontWeight: 600,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
      }}
    >
      {Icon && <Icon fontSize={isSm ? 12 : 14} primaryFill={fg} />}
      <span>{children}</span>
    </div>
  );
}

interface IconBadgeProps {
  Icon: IconComponent;
  bg: string;
  size?: number;
  iconSize?: number;
  glow?: string;
  style?: CSSProperties;
}

export function IconBadge({ Icon, bg, size = 40, iconSize, glow, style }: IconBadgeProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: glow ? `0 4px 14px ${glow}66` : '0 2px 6px rgba(0,0,0,0.1)',
        ...style,
      }}
    >
      <Icon fontSize={iconSize ?? Math.round(size * 0.5)} primaryFill="#ffffff" />
    </div>
  );
}
