import { CategoryId, GameItem, PaymentMethod } from '../types';

export const BRAND_NAME = '599bet';
export const BRAND_DOMAIN = '.com';

export const PAYMENT_CHANNELS: Record<
  PaymentMethod,
  {
    id: PaymentMethod;
    nameBn: string;
    nameEn: string;
    agentNumber: string;
    accountType: string;
    minDeposit: number;
    maxDeposit: number;
    minWithdraw: number;
    maxWithdraw: number;
    color: string;
    bgSoft: string;
    instructionBn: string;
  }
> = {
  bkash: {
    id: 'bkash',
    nameBn: 'বিকাশ',
    nameEn: 'bKash',
    agentNumber: '01700-000000',
    accountType: 'ডেমো নম্বর (ভার্চুয়াল)',
    minDeposit: 200,
    maxDeposit: 25000,
    minWithdraw: 200,
    maxWithdraw: 25000,
    color: '#E2136E',
    bgSoft: 'rgba(226, 19, 110, 0.14)',
    instructionBn: 'এটি শুধুমাত্র ডেমো/ভার্চুয়াল ডিপোজিট সিমুলেশন — কোনো আসল টাকা পাঠাবেন না। শুধু পরিমাণ লিখে নিশ্চিত করলেই ভার্চুয়াল ব্যালেন্স যোগ হবে।',
  },
  nagad: {
    id: 'nagad',
    nameBn: 'নগদ',
    nameEn: 'Nagad',
    agentNumber: '01800-000000',
    accountType: 'ডেমো নম্বর (ভার্চুয়াল)',
    minDeposit: 200,
    maxDeposit: 25000,
    minWithdraw: 200,
    maxWithdraw: 25000,
    color: '#F6821F',
    bgSoft: 'rgba(246, 130, 31, 0.14)',
    instructionBn: 'এটি শুধুমাত্র ডেমো/ভার্চুয়াল ডিপোজিট সিমুলেশন — কোনো আসল টাকা পাঠাবেন না। শুধু পরিমাণ লিখে নিশ্চিত করলেই ভার্চুয়াল ব্যালেন্স যোগ হবে।',
  },
};

export const DEPOSIT_PRESETS = [200, 500, 1000, 2000, 5000, 10000, 25000];
export const BET_TIERS = [0.5, 1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];

export const SIGNUP_BONUS_AMOUNT = 199;
export const FIRST_DEPOSIT_MAX_BONUS = 10000;
export const TURNOVER_MULTIPLIER = 3; // Light demo turnover requirement so users can enjoy withdrawing

export const CATEGORIES: { id: CategoryId; labelEn: string; labelBn: string }[] = [
  { id: 'hot', labelEn: 'Hot Games', labelBn: 'হট গেমস' },
  { id: 'slots', labelEn: 'Slots', labelBn: 'স্লটস' },
  { id: 'live', labelEn: 'Live', labelBn: 'লাইভ' },
  { id: 'fish', labelEn: 'Fish', labelBn: 'ফিশ' },
  { id: 'poker', labelEn: 'Poker', labelBn: 'পোকার' },
  { id: 'sports', labelEn: 'Sports', labelBn: 'স্পোর্টস' },
  { id: 'favorites', labelEn: 'Favorites', labelBn: 'পছন্দের' },
];

export const GAMES: GameItem[] = [
  {
    id: 'aviator',
    title: 'Aviator',
    provider: 'SPRIBE',
    category: 'slots',
    isHot: true,
    mode: 'aviator',
    minBet: 0.5,
    maxMultiplier: '100x',
    accentFrom: '#b91c1c',
    accentTo: '#1c1917',
  },
  {
    id: 'super-ace',
    title: 'Super Ace',
    provider: 'JILI',
    category: 'slots',
    isHot: true,
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '1500x',
    accentFrom: '#16a34a',
    accentTo: '#facc15',
  },
  {
    id: 'sugar-teddy',
    title: 'Sugar Teddy x1000',
    provider: 'PP',
    category: 'slots',
    isHot: true,
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '1000x',
    accentFrom: '#0ea5e9',
    accentTo: '#ec4899',
  },
  {
    id: 'wild-bounty',
    title: 'Wild Bounty Showdown',
    provider: 'PG',
    category: 'slots',
    isHot: true,
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '5000x',
    accentFrom: '#b45309',
    accentTo: '#451a03',
  },
  {
    id: 'super-ace-deluxe',
    title: 'Super Ace Deluxe',
    provider: 'JILI',
    category: 'slots',
    isHot: true,
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '2000x',
    accentFrom: '#15803d',
    accentTo: '#dc2626',
  },
  {
    id: 'super-elements',
    title: 'Super Elements',
    provider: 'FC',
    category: 'slots',
    isHot: true,
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '2000x',
    accentFrom: '#ea580c',
    accentTo: '#facc15',
  },
  {
    id: 'fortune-gems',
    title: 'Fortune Gems 3',
    provider: 'JILI',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '500x',
    accentFrom: '#7e22ce',
    accentTo: '#f59e0b',
  },
  {
    id: 'boxing-king',
    title: 'Boxing King',
    provider: 'JILI',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '2000x',
    accentFrom: '#991b1b',
    accentTo: '#f59e0b',
  },
  {
    id: 'crazy-wheel',
    title: 'Crazy Time',
    provider: 'EVO',
    category: 'live',
    isHot: false,
    mode: 'wheel',
    minBet: 0.5,
    maxMultiplier: '20x',
    accentFrom: '#0d9488',
    accentTo: '#1e1b4b',
  },
  {
    id: 'live-baccarat',
    title: 'Royal Baccarat',
    provider: 'EVO',
    category: 'live',
    mode: 'cards',
    minBet: 0.5,
    maxMultiplier: '8x',
    accentFrom: '#7f1d1d',
    accentTo: '#18181b',
  },
  {
    id: 'lightning-roulette',
    title: 'Lightning Wheel',
    provider: 'EVO',
    category: 'live',
    mode: 'wheel',
    minBet: 0.5,
    maxMultiplier: '15x',
    accentFrom: '#ca8a04',
    accentTo: '#111827',
  },
  {
    id: 'ocean-king',
    title: 'Mega Fishing',
    provider: 'JILI',
    category: 'fish',
    mode: 'wheel',
    minBet: 0.5,
    maxMultiplier: '20x',
    accentFrom: '#0284c7',
    accentTo: '#0f172a',
  },
  {
    id: 'jackpot-fishing',
    title: 'Jackpot Fishing',
    provider: 'JILI',
    category: 'fish',
    mode: 'aviator',
    minBet: 0.5,
    maxMultiplier: '100x',
    accentFrom: '#0369a1',
    accentTo: '#164e63',
  },
  {
    id: 'teen-patti',
    title: 'Teen Patti Gold',
    provider: 'KING',
    category: 'poker',
    mode: 'cards',
    minBet: 0.5,
    maxMultiplier: '8x',
    accentFrom: '#6d28d9',
    accentTo: '#1e1b4b',
  },
  {
    id: 'texas-holdem',
    title: 'Lucky Poker Hi-Lo',
    provider: 'KING',
    category: 'poker',
    mode: 'cards',
    minBet: 0.5,
    maxMultiplier: '8x',
    accentFrom: '#4c1d95',
    accentTo: '#0f172a',
  },
  {
    id: 'football-crash',
    title: 'Goal Striker',
    provider: 'SB',
    category: 'sports',
    mode: 'wheel',
    minBet: 0.5,
    maxMultiplier: '10x',
    accentFrom: '#166534',
    accentTo: '#052e16',
  },
  {
    id: 'cricket-x',
    title: 'Cricket X',
    provider: 'SMART',
    category: 'sports',
    mode: 'aviator',
    minBet: 0.5,
    maxMultiplier: '100x',
    accentFrom: '#15803d',
    accentTo: '#0c4a6e',
  },
  // Extra popular slot games across major providers
  {
    id: 'gates-of-olympus',
    title: 'Gates of Olympus',
    provider: 'PP',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '5000x',
    accentFrom: '#4f46e5',
    accentTo: '#7e22ce',
  },
  {
    id: 'sweet-bonanza',
    title: 'Sweet Bonanza',
    provider: 'PP',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '21100x',
    accentFrom: '#ec4899',
    accentTo: '#0284c7',
  },
  {
    id: 'sugar-rush',
    title: 'Sugar Rush 1000',
    provider: 'PP',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '25000x',
    accentFrom: '#f472b6',
    accentTo: '#a855f7',
  },
  {
    id: 'mahjong-ways-2',
    title: 'Mahjong Ways 2',
    provider: 'PG',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '100000x',
    accentFrom: '#047857',
    accentTo: '#064e3b',
  },
  {
    id: 'lucky-neko',
    title: 'Lucky Neko',
    provider: 'PG',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '100000x',
    accentFrom: '#dc2626',
    accentTo: '#f59e0b',
  },
  {
    id: 'fortune-tiger',
    title: 'Fortune Tiger',
    provider: 'PG',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '2500x',
    accentFrom: '#b45309',
    accentTo: '#dc2626',
  },
  {
    id: 'money-coming',
    title: 'Money Coming',
    provider: 'JILI',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '10000x',
    accentFrom: '#166534',
    accentTo: '#ca8a04',
  },
  {
    id: 'golden-empire',
    title: 'Golden Empire',
    provider: 'JILI',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '2000x',
    accentFrom: '#ca8a04',
    accentTo: '#713f12',
  },
  {
    id: 'charge-buffalo',
    title: 'Charge Buffalo',
    provider: 'JILI',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '4000x',
    accentFrom: '#92400e',
    accentTo: '#1c1917',
  },
  {
    id: 'mines-spribe',
    title: 'Mines Turbo',
    provider: 'SPRIBE',
    category: 'slots',
    mode: 'wheel',
    minBet: 0.5,
    maxMultiplier: '50x',
    accentFrom: '#0369a1',
    accentTo: '#0f172a',
  },
  {
    id: 'plinko-spribe',
    title: 'Plinko X',
    provider: 'SPRIBE',
    category: 'slots',
    mode: 'wheel',
    minBet: 0.5,
    maxMultiplier: '100x',
    accentFrom: '#1d4ed8',
    accentTo: '#312e81',
  },
  {
    id: 'aviator-classic',
    title: 'Aviator Classic',
    provider: 'AVIATOR',
    category: 'slots',
    mode: 'aviator',
    minBet: 0.5,
    maxMultiplier: '100x',
    accentFrom: '#991b1b',
    accentTo: '#0f172a',
  },
  {
    id: 'fc-chinese-new-year',
    title: 'Chinese New Year 2',
    provider: 'FC',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '10000x',
    accentFrom: '#b91c1c',
    accentTo: '#eab308',
  },
  {
    id: 'fc-night-market',
    title: 'Night Market',
    provider: 'FC',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '15000x',
    accentFrom: '#0f766e',
    accentTo: '#ea580c',
  },
  {
    id: 'roma-joker',
    title: 'Roma Legacy',
    provider: 'JOKER',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '3000x',
    accentFrom: '#7c2d12',
    accentTo: '#f59e0b',
  },
  {
    id: 'golden-dragon-jdb',
    title: 'Birds Party',
    provider: 'JDB',
    category: 'slots',
    mode: 'slots',
    minBet: 0.5,
    maxMultiplier: '2000x',
    accentFrom: '#0284c7',
    accentTo: '#16a34a',
  },
];

export interface SlotProvider {
  id: string;
  label: string;
  sub?: string;
  italic?: boolean;
}

export const SLOT_PROVIDERS: SlotProvider[] = [
  { id: 'ALL', label: 'All' },
  { id: 'JILI', label: 'JILI' },
  { id: 'SPRIBE', label: 'SPRIBE' },
  { id: 'PG', label: 'PG', sub: 'SOFT' },
  { id: 'PP', label: 'PRAGMATIC', sub: 'PLAY' },
  { id: 'YGGDRASIL', label: 'YGGDRASIL' },
  { id: 'PLAYSTAR', label: 'PLAYSTAR' },
  { id: 'AMIGO', label: 'AMIGO', sub: 'GAMING' },
  { id: 'ASKMESLOT', label: 'askmeslot' },
  { id: 'VA', label: 'VA', sub: 'VICTORY ARK' },
  { id: 'FC', label: 'FC', sub: 'FA CHAI' },
  { id: 'FIRST PERSON', label: 'FIRST PERSON' },
  { id: 'FASTSPIN', label: 'FASTSPIN', italic: true },
  { id: 'NAGA', label: 'NAGA', sub: 'GAMES' },
  { id: 'MICROGAMING', label: 'Microgaming' },
  { id: 'GEMINI', label: 'GEMINI' },
  { id: 'AVATARUX', label: 'AVATARUX' },
  { id: 'BT GAMING', label: 'BT', sub: 'GAMING' },
  { id: 'YELLOW BAT', label: 'YB', sub: 'YELLOW BAT' },
  { id: 'BNG', label: 'BNG' },
  { id: 'AMEBA', label: 'AMEBA' },
  { id: 'FTG', label: 'FTG' },
  { id: 'RED TIGER', label: 'RED TIGER' },
  { id: 'WAZDAN', label: 'WAZDAN' },
  { id: 'CALETA', label: 'Caleta' },
  { id: 'OCTOPLAY', label: 'OCTOPLAY' },
  { id: 'SPADEGAMING', label: 'Spadegaming' },
  { id: 'NETENT', label: 'NETENT' },
  { id: 'MASCOT', label: 'MASCOT' },
  { id: 'NEXTSPIN', label: 'NEXTSPIN', italic: true },
  { id: 'BTG', label: 'BigTime', sub: 'GAMING' },
  { id: 'LIVE22', label: 'Live22', italic: true },
  { id: 'BOOMING', label: 'BOOMING', sub: 'GAMES' },
  { id: '5G GAMES', label: '5G GAMES' },
  { id: 'MEGA', label: 'MEGA', sub: 'ENT.' },
  { id: 'GAMEPLAY', label: 'GAMEPLAY' },
  { id: 'RELAX', label: 'RELAX', sub: 'GAMING' },
  { id: 'SMARTSOFT', label: 'SMARTSOFT' },
  { id: 'JDB', label: 'JDB', italic: true },
  { id: 'NOLIMIT', label: 'NOLIMIT', sub: 'CITY' },
  { id: 'KA GAMING', label: 'KA Gaming' },
  { id: 'JOKER', label: 'JOKER', italic: true },
  { id: 'PLAYTECH', label: 'playtech', italic: true },
  { id: 'EVOPLAY', label: 'EVOPLAY' },
  { id: 'KINGMIDAS', label: 'KINGMIDAS' },
  { id: 'AVIATOR', label: 'Aviator', italic: true },
  { id: 'INOUT', label: 'iNOUT', italic: true },
  { id: 'RP', label: 'RP' },
  { id: 'PASCAL', label: 'PASCAL' },
  { id: 'MEGAWIN', label: 'MEGAWIN', italic: true },
  { id: 'TPG', label: 'TPG' },
  { id: 'IDEAL', label: 'IDEAL', sub: 'GAMING' },
  { id: 'DA', label: 'DA', italic: true },
  { id: 'HOORAY', label: 'HOORAY', sub: 'GAMING' },
  { id: 'HACKSAW', label: 'HACKSAW', sub: 'GAMING' },
  { id: 'FUNKY', label: 'FUNKY', sub: 'GAMES' },
];

const GENERATED_PALETTES: [string, string][] = [
  ['#7e22ce', '#1e1b4b'],
  ['#b91c1c', '#450a0a'],
  ['#0f766e', '#134e4a'],
  ['#b45309', '#451a03'],
  ['#1d4ed8', '#0f172a'],
  ['#be123c', '#3b0764'],
];

const GENERATED_TITLES = ['Mega Fortune', 'Golden Spin', 'Wild Crown', 'Jackpot Blitz'];

export function getSlotGamesByProviders(selectedIds: string[]): GameItem[] {
  const allSlots = GAMES.filter((g) => g.category === 'slots');
  if (selectedIds.length === 0 || selectedIds.includes('ALL')) {
    return allSlots;
  }

  const results: GameItem[] = [];
  for (const pid of selectedIds) {
    const matched = allSlots.filter((g) => g.provider.toUpperCase() === pid.toUpperCase());
    if (matched.length > 0) {
      results.push(...matched);
    } else {
      const providerMeta = SLOT_PROVIDERS.find((p) => p.id === pid);
      const displayProv = providerMeta?.label || pid;
      const hash = pid.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      GENERATED_TITLES.forEach((suffix, i) => {
        const [from, to] = GENERATED_PALETTES[(hash + i) % GENERATED_PALETTES.length];
        results.push({
          id: `gen_${pid.toLowerCase().replace(/\s+/g, '_')}_${i}`,
          title: `${displayProv} ${suffix}`,
          provider: pid,
          category: 'slots',
          mode: i === 3 ? 'wheel' : i === 2 && pid === 'AVIATOR' ? 'aviator' : 'slots',
          minBet: 0.5,
          maxMultiplier: i === 0 ? '2000x' : i === 1 ? '1000x' : '500x',
          accentFrom: from,
          accentTo: to,
        });
      });
    }
  }
  return results;
}

export const MARQUEE_ITEMS = [
  'সাইন আপ করলেই ফ্রি ৳১৯৯ ভার্চুয়াল ডেমো বোনাস!',
  '৳300 ভার্চুয়াল কমিশন বন্ধুদের আমন্ত্রণ জানিয়ে',
  'প্রথম ডেমো জমার উপরে ১০০% বোনাস (সর্বোচ্চ ৳১০,০০০)',
  'সম্পূর্ণ ডেমো/ভার্চুয়াল বিনোদন অ্যাপ — কোনো আসল টাকা লেনদেন হয় না',
  '২৪/৭ সাপোর্ট ও দৈনিক লগইন রিওয়ার্ড',
];

export const FAQS = [
  {
    q: 'প্রথম জমার উপরে ১০০% বোনাস কীভাবে পাব?',
    a: 'রেজিস্টার করার পর ডিপোজিট পেজে গিয়ে বিকাশ বা নগদ সিলেক্ট করুন এবং "১০০% প্রথম জমা বোনাস" অপশনটি চালু রাখুন। জমা নিশ্চিত হলেই সমপরিমাণ বোনাস (সর্বোচ্চ ৳১০,০০০) আপনার অ্যাকাউন্টে যোগ হবে।',
  },
  {
    q: 'বিকাশ ও নগদে সর্বনিম্ন ডিপোজিট ও উত্তোলন কত?',
    a: 'বিকাশ ও নগদ উভয় মাধ্যমেই সর্বনিম্ন ডিপোজিট ৳২০০ এবং সর্বনিম্ন উত্তোলন ৳২০০। সর্বোচ্চ এককালীন লেনদেন ৳২৫,০০০।',
  },
  {
    q: 'বোনাস ব্যালেন্স উত্তোলনের নিয়ম কী?',
    a: 'বোনাস নেওয়ার পর সহজ ৩x টার্নওভার (গেমে বাজি ধরলেই টার্নওভার কমে) সম্পন্ন হলে সম্পূর্ণ ব্যালেন্স উত্তোলনযোগ্য হয়ে যাবে।',
  },
  {
    q: 'এটি কি আসল টাকার ক্যাসিনো?',
    a: 'না, এই অ্যাপটি সম্পূর্ণ ডেমো/ভার্চুয়াল বিনোদনের জন্য তৈরি। আপনার অ্যাকাউন্ট, ব্যালেন্স, বিকাশ/নগদ ডিপোজিট ও উত্তোলন আপনার ব্রাউজারে লোকাল স্টোরেজে সংরক্ষিত থাকে।',
  },
];
