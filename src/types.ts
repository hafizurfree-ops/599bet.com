export type CategoryId = 'hot' | 'slots' | 'live' | 'fish' | 'poker' | 'sports' | 'favorites';

export type BottomTab = 'home' | 'deposit' | 'promotion' | 'agent' | 'member';

export type PaymentMethod = 'bkash' | 'nagad';

export type GameMode = 'aviator' | 'slots' | 'cards' | 'wheel';

export interface GameItem {
  id: string;
  title: string;
  provider: string;
  category: Exclude<CategoryId, 'favorites' | 'hot'>;
  isHot?: boolean;
  mode: GameMode;
  minBet: number;
  maxMultiplier: string;
  accentFrom: string;
  accentTo: string;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  type: 'deposit' | 'withdraw' | 'bonus' | 'cashback' | 'referral';
  method?: PaymentMethod;
  amount: number;
  bonusAmount?: number;
  accountNumber?: string;
  trxId: string;
  status: 'completed' | 'pending';
  note: string;
  createdAt: string;
}

export interface BetRecord {
  id: string;
  userId: string;
  gameId: string;
  gameTitle: string;
  betAmount: number;
  winAmount: number;
  multiplier: number;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  uid: string;
  identifier: string; // phone or username
  displayName: string;
  password: string; // demo localStorage only
  mainBalance: number;
  bonusBalance: number;
  turnoverRequired: number;
  turnoverCompleted: number;
  firstDepositClaimed: boolean;
  totalDeposited: number;
  totalWithdrawn: number;
  totalWagered: number;
  referralCode: string;
  referredBy?: string;
  invitedCount: number;
  commissionBalance: number;
  lastDailyCheckIn?: string;
  lastCashbackClaim?: string;
  favoriteGameIds: string[];
  vipLevel: number;
  createdAt: string;
}

export interface AuthModalState {
  open: boolean;
  mode: 'login' | 'register';
}

export interface WalletModalState {
  open: boolean;
  tab: 'deposit' | 'withdraw' | 'history';
  preselectBonus?: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
