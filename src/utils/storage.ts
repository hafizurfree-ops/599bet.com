import { BetRecord, TransactionRecord, UserAccount } from '../types';

const KEYS = {
  USERS: 'b299_users_v1',
  SESSION: 'b299_active_user_id_v1',
  TRANSACTIONS: 'b299_transactions_v1',
  BETS: 'b299_bets_v1',
  GUEST_FAVS: 'b299_guest_favorites_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
}

export function generateUid(): string {
  return String(Math.floor(10000000 + Math.random() * 89999999));
}

export function generateTrxId(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = prefix;
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function getUsers(): UserAccount[] {
  return safeRead<UserAccount[]>(KEYS.USERS, []);
}

export function saveUsers(users: UserAccount[]): void {
  safeWrite(KEYS.USERS, users);
}

export function getActiveUserId(): string | null {
  return safeRead<string | null>(KEYS.SESSION, null);
}

export function setActiveUserId(userId: string | null): void {
  safeWrite(KEYS.SESSION, userId);
}

export function getActiveUser(): UserAccount | null {
  const id = getActiveUserId();
  if (!id) return null;
  return getUsers().find((u) => u.id === id) ?? null;
}

export function updateUser(updated: UserAccount): UserAccount[] {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === updated.id);
  if (idx >= 0) {
    users[idx] = updated;
  } else {
    users.push(updated);
  }
  saveUsers(users);
  return users;
}

export function getTransactions(userId?: string): TransactionRecord[] {
  const all = safeRead<TransactionRecord[]>(KEYS.TRANSACTIONS, []);
  return userId ? all.filter((t) => t.userId === userId) : all;
}

export function addTransaction(tx: TransactionRecord): void {
  const all = safeRead<TransactionRecord[]>(KEYS.TRANSACTIONS, []);
  safeWrite(KEYS.TRANSACTIONS, [tx, ...all].slice(0, 120));
}

export function getBetHistory(userId?: string): BetRecord[] {
  const all = safeRead<BetRecord[]>(KEYS.BETS, []);
  return userId ? all.filter((b) => b.userId === userId) : all;
}

export function addBetRecord(bet: BetRecord): void {
  const all = safeRead<BetRecord[]>(KEYS.BETS, []);
  safeWrite(KEYS.BETS, [bet, ...all].slice(0, 120));
}

export function getGuestFavorites(): string[] {
  return safeRead<string[]>(KEYS.GUEST_FAVS, ['aviator', 'super-ace']);
}

export function saveGuestFavorites(ids: string[]): void {
  safeWrite(KEYS.GUEST_FAVS, ids);
}

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function validateBdPhoneOrUsername(value: string): boolean {
  const trimmed = value.trim();
  const phoneRegex = /^01[3-9]\d{8}$/;
  const userRegex = /^[a-zA-Z0-9_]{4,18}$/;
  return phoneRegex.test(trimmed) || userRegex.test(trimmed);
}

export function validateBdPhone(value: string): boolean {
  const clean = value.replace(/[-\s]/g, '').trim();
  return /^01[3-9]\d{8}$/.test(clean);
}
