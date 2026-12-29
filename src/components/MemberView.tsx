import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  AtSign,
  Award,
  Check,
  Copy,
  Download,
  FileCheck2,
  FileClock,
  FileSpreadsheet,
  FileUp,
  Gift,
  Headphones,
  HelpCircle,
  History,
  Landmark,
  LogOut,
  MessageSquarePlus,
  RefreshCcw,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { SIGNUP_BONUS_AMOUNT } from '../data/games';
import { UserAccount } from '../types';
import {
  addTransaction,
  formatBDT,
  generateTrxId,
  getBetHistory,
  getTodayKey,
  getTransactions,
  validateBdPhone,
} from '../utils/storage';

type MemberSheet =
  | null
  | 'rewards'
  | 'bet_history'
  | 'pnl'
  | 'deposit_record'
  | 'withdraw_record'
  | 'account'
  | 'security'
  | 'bank'
  | 'rebate'
  | 'messages'
  | 'suggestion'
  | 'download';

interface MemberViewProps {
  user: UserAccount | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenWallet: (tab: 'deposit' | 'withdraw' | 'history') => void;
  onOpenAgent: () => void;
  onOpenGames: () => void;
  onOpenSupport: () => void;
  onUpdateUser: (updated: UserAccount) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
  onLogout: () => void;
}

interface BankEntry {
  method: 'bkash' | 'nagad';
  number: string;
  label: string;
}

function readBankEntries(userId: string): BankEntry[] {
  try {
    const raw = localStorage.getItem(`b299_banks_${userId}`);
    return raw ? (JSON.parse(raw) as BankEntry[]) : [];
  } catch {
    return [];
  }
}

function saveBankEntries(userId: string, entries: BankEntry[]): void {
  try {
    localStorage.setItem(`b299_banks_${userId}`, JSON.stringify(entries));
  } catch {
    // ignore storage quota errors
  }
}

function readUnreadCount(userId: string): number {
  try {
    const raw = localStorage.getItem(`b299_unread_msg_${userId}`);
    if (raw === null) return 3;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 3;
  }
}

function saveUnreadCount(userId: string, count: number): void {
  try {
    localStorage.setItem(`b299_unread_msg_${userId}`, String(count));
  } catch {
    // ignore
  }
}

const WELCOME_MESSAGES = [
  {
    id: 'm1',
    title: `স্বাগতম! ৳${SIGNUP_BONUS_AMOUNT} ফ্রি ডেমো বোনাস চালু আছে`,
    body: `নতুন অ্যাকাউন্ট খোলার জন্য ধন্যবাদ। আপনার বোনাস ওয়ালেটে ৳${SIGNUP_BONUS_AMOUNT} ভার্চুয়াল ডেমো ব্যালেন্স যোগ করা হয়েছে—যেকোনো গেমে ৫০ পয়সা থেকে শুরু করে খেলতে পারবেন।`,
    time: 'আজ',
  },
  {
    id: 'm2',
    title: '৳0.50 থেকে MAX বেটিং গাইড',
    body: 'Aviator, Super Ace, Sugar Teddy সহ সব স্লট ও কার্ড গেমে কম্বো মাল্টিপ্লায়ার, অটো স্পিন, টার্বো এবং সাউন্ড ইফেক্ট ব্যবহার করতে পারবেন।',
    time: 'আজ',
  },
  {
    id: 'm3',
    title: 'ভার্চুয়াল বিনোদন নিরাপত্তা বিজ্ঞপ্তি',
    body: '599bet একটি ভার্চুয়াল ডেমো বিনোদন অ্যাপ। এখানে সকল ব্যালেন্স, ডিপোজিট এবং উত্তোলন শুধুমাত্র আপনার ডিভাইসের লোকাল স্টোরেজে সংরক্ষিত।',
    time: 'নিরাপত্তা',
  },
];

export const MemberView: React.FC<MemberViewProps> = ({
  user,
  onOpenAuth,
  onOpenWallet,
  onOpenAgent,
  onOpenGames,
  onOpenSupport,
  onUpdateUser,
  onToast,
  onLogout,
}) => {
  const [activeSheet, setActiveSheet] = useState<MemberSheet>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [unreadMap, setUnreadMap] = useState<Record<string, number>>({});

  // Editable profile state
  const [editName, setEditName] = useState('');

  // Security password change state
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  // Bank account state
  const [bankMethod, setBankMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [bankNumber, setBankNumber] = useState('');
  const [bankLabel, setBankLabel] = useState('');
  const [bankVersion, setBankVersion] = useState(0);

  // Suggestion state
  const [suggestion, setSuggestion] = useState('');

  const unreadCount = user
    ? unreadMap[user.id] !== undefined
      ? unreadMap[user.id]
      : readUnreadCount(user.id)
    : 3;

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      onToast('success', 'ব্যালেন্স আপডেট করা হয়েছে।');
    }, 450);
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in sandboxed iframe
    }
    setCopiedKey(true);
    onToast('success', `কপি হয়েছে: ${text}`);
    window.setTimeout(() => setCopiedKey(false), 1500);
  };

  const requireLogin = (fn: () => void) => {
    if (!user) {
      onToast('info', 'এই ফিচার ব্যবহার করতে লগইন বা রেজিস্টার করুন (ফ্রি ৳১৯৯ বোনাস!)।');
      onOpenAuth('register');
      return;
    }
    fn();
  };

  const openCategory = (key: string) => {
    if (key === 'customer' || key === 'help') {
      onOpenSupport();
      return;
    }
    if (key === 'download') {
      setActiveSheet('download');
      return;
    }
    requireLogin(() => {
      if (!user) return;
      switch (key) {
        case 'rewards':
          setActiveSheet('rewards');
          break;
        case 'bet_history':
          setActiveSheet('bet_history');
          break;
        case 'pnl':
          setActiveSheet('pnl');
          break;
        case 'deposit_record':
          setActiveSheet('deposit_record');
          break;
        case 'withdraw_record':
          setActiveSheet('withdraw_record');
          break;
        case 'tx_history':
          onOpenWallet('history');
          break;
        case 'account':
          setEditName(user.displayName);
          setActiveSheet('account');
          break;
        case 'security':
          setOldPass('');
          setNewPass('');
          setConfirmPass('');
          setActiveSheet('security');
          break;
        case 'invite':
          onOpenAgent();
          break;
        case 'rebate':
          setActiveSheet('rebate');
          break;
        case 'messages':
          saveUnreadCount(user.id, 0);
          setUnreadMap((prev) => ({ ...prev, [user.id]: 0 }));
          setActiveSheet('messages');
          break;
        case 'suggestion':
          setSuggestion('');
          setActiveSheet('suggestion');
          break;
        case 'logout':
          onLogout();
          break;
        default:
          break;
      }
    });
  };

  const memberItems: Array<{
    key: string;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { key: 'rewards', label: 'My Rewards', icon: <Trophy className="w-6 h-6" /> },
    { key: 'bet_history', label: 'Bet History', icon: <History className="w-6 h-6" /> },
    { key: 'pnl', label: 'Profit And Loss', icon: <FileSpreadsheet className="w-6 h-6" /> },
    { key: 'deposit_record', label: 'Deposit Record', icon: <FileUp className="w-6 h-6" /> },
    { key: 'withdraw_record', label: 'Withdrawal Record', icon: <FileCheck2 className="w-6 h-6" /> },
    { key: 'tx_history', label: 'Transaction History', icon: <FileClock className="w-6 h-6" /> },
    { key: 'account', label: 'My Account', icon: <User className="w-6 h-6" /> },
    { key: 'security', label: 'Security Center', icon: <ShieldCheck className="w-6 h-6" /> },
    { key: 'invite', label: 'Invite Friends', icon: <UserPlus className="w-6 h-6" /> },
    { key: 'rebate', label: 'Rebate', icon: <RefreshCcw className="w-6 h-6" /> },
    {
      key: 'messages',
      label: 'Internal Message',
      icon: <AtSign className="w-6 h-6" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { key: 'suggestion', label: 'Suggestion', icon: <MessageSquarePlus className="w-6 h-6" /> },
    { key: 'download', label: 'Download', icon: <Download className="w-6 h-6" /> },
    { key: 'customer', label: 'Customer', icon: <Headphones className="w-6 h-6" /> },
    { key: 'help', label: 'Help Center', icon: <HelpCircle className="w-6 h-6" /> },
    { key: 'logout', label: 'Logout', icon: <LogOut className="w-6 h-6" /> },
  ];

  const totalBalance = user ? Number((user.mainBalance + user.bonusBalance).toFixed(2)) : 0;
  const joinDate = user ? user.createdAt.slice(0, 10) : '';
  const allBets = user ? getBetHistory(user.id) : [];
  const allTx = user ? getTransactions(user.id) : [];
  const depositTxs = allTx.filter((t) => t.type === 'deposit' || t.type === 'bonus');
  const withdrawTxs = allTx.filter((t) => t.type === 'withdraw');

  // Profit & Loss stats from real bet history
  const totalBetAmt = allBets.reduce((s, b) => s + b.betAmount, 0);
  const totalWinAmt = allBets.reduce((s, b) => s + b.winAmount, 0);
  const netPnL = Number((totalWinAmt - totalBetAmt).toFixed(2));
  const winCount = allBets.filter((b) => b.winAmount > 0).length;
  const winRate = allBets.length > 0 ? Math.round((winCount / allBets.length) * 100) : 0;

  // Daily Check-in & Rebate helpers
  const todayKey = getTodayKey();
  const checkedInToday = user?.lastDailyCheckIn === todayKey;
  const rebateClaimedToday = user?.lastCashbackClaim === todayKey;
  const estimatedRebate = user
    ? Number(Math.max(0, user.totalWagered * 0.005).toFixed(2))
    : 0;

  const bankEntries = user ? readBankEntries(user.id) : [];
  // consume bankVersion so lint sees it used for live re-read after save/delete
  void bankVersion;

  const handleDailyCheckIn = () => {
    if (!user || checkedInToday) return;
    const reward = 50;
    const updated: UserAccount = {
      ...user,
      bonusBalance: Number((user.bonusBalance + reward).toFixed(2)),
      lastDailyCheckIn: todayKey,
    };
    onUpdateUser(updated);
    addTransaction({
      id: `tx_${Date.now()}`,
      userId: user.id,
      type: 'bonus',
      amount: reward,
      trxId: generateTrxId('DC'),
      status: 'completed',
      note: 'দৈনিক লগইন ডেমো বোনাস',
      createdAt: new Date().toISOString(),
    });
    onToast('success', `দৈনিক চেক-ইন সফল! +৳${reward} বোনাস যোগ হয়েছে।`);
  };

  const handleClaimRebate = () => {
    if (!user) return;
    if (rebateClaimedToday) {
      onToast('info', 'আজকের রিবেট ইতিমধ্যেই নেওয়া হয়েছে।');
      return;
    }
    if (estimatedRebate < 0.5) {
      onToast('info', 'রিবেট নিতে গেমে আরও কিছুটা খেলুন (ন্যূনতম ৳0.50)।');
      return;
    }
    const updated: UserAccount = {
      ...user,
      bonusBalance: Number((user.bonusBalance + estimatedRebate).toFixed(2)),
      lastCashbackClaim: todayKey,
    };
    onUpdateUser(updated);
    addTransaction({
      id: `tx_${Date.now()}`,
      userId: user.id,
      type: 'cashback',
      amount: estimatedRebate,
      trxId: generateTrxId('RB'),
      status: 'completed',
      note: '০.৫% গেম রিবেট (ভার্চুয়াল ডেমো)',
      createdAt: new Date().toISOString(),
    });
    onToast('success', `+৳${formatBDT(estimatedRebate)} রিবেট বোনাস ওয়ালেটে যোগ হয়েছে!`);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const clean = editName.trim();
    if (clean.length < 2) {
      onToast('error', 'কমপক্ষে ২ অক্ষরের নাম দিন।');
      return;
    }
    onUpdateUser({ ...user, displayName: clean });
    onToast('success', 'প্রোফাইল নাম আপডেট হয়েছে।');
    setActiveSheet(null);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (oldPass !== user.password) {
      onToast('error', 'বর্তমান পাসওয়ার্ড সঠিক নয়।');
      return;
    }
    if (newPass.length < 4) {
      onToast('error', 'নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
      return;
    }
    if (newPass !== confirmPass) {
      onToast('error', 'নতুন পাসওয়ার্ড ও নিশ্চিত পাসওয়ার্ড মেলেনি।');
      return;
    }
    onUpdateUser({ ...user, password: newPass });
    onToast('success', 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।');
    setActiveSheet(null);
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!validateBdPhone(bankNumber)) {
      onToast('error', 'সঠিক ১১ সংখ্যার বিকাশ/নগদ নম্বর দিন (01XXXXXXXXX)।');
      return;
    }
    const next: BankEntry[] = [
      {
        method: bankMethod,
        number: bankNumber.replace(/[-\s]/g, '').trim(),
        label: bankLabel.trim() || (bankMethod === 'bkash' ? 'বিকাশ (ডেমো)' : 'নগদ (ডেমো)'),
      },
      ...bankEntries.filter((b) => b.number !== bankNumber.trim()),
    ].slice(0, 5);
    saveBankEntries(user.id, next);
    setBankNumber('');
    setBankLabel('');
    setBankVersion((v) => v + 1);
    onToast('success', 'ডেমো ওয়ালেট নম্বর সংরক্ষিত হয়েছে।');
  };

  const handleDeleteBank = (num: string) => {
    if (!user) return;
    saveBankEntries(
      user.id,
      bankEntries.filter((b) => b.number !== num)
    );
    setBankVersion((v) => v + 1);
    onToast('info', 'ওয়ালেট নম্বর মুছে ফেলা হয়েছে।');
  };

  const handleSuggestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestion.trim().length < 5) {
      onToast('error', 'অনুগ্রহ করে কমপক্ষে ৫ অক্ষরের মতামত লিখুন।');
      return;
    }
    setSuggestion('');
    setActiveSheet(null);
    onToast('success', 'আপনার মূল্যবান মতামতের জন্য ধন্যবাদ!');
  };

  return (
    <div className="space-y-0 pb-8 max-w-[540px] mx-auto">
      {/* === TOP VIP PROFILE CARD (Matching Member Center reference) === */}
      <div className="relative overflow-hidden rounded-t-3xl bg-gradient-to-br from-[#d9dfe6] via-[#eef2f6] to-[#cfd7e2] text-slate-900 p-4 sm:p-5 shadow-lg">
        {/* Decorative VIP crest watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-2 w-40 h-40 opacity-[0.12] flex items-center justify-center"
        >
          <div className="w-32 h-32 rounded-full border-[10px] border-slate-700 flex items-center justify-center">
            <Award className="w-16 h-16 text-slate-700" />
          </div>
        </div>

        {user ? (
          <>
            <div className="relative flex items-center gap-3.5">
              {/* Avatar */}
              <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full p-[3px] bg-gradient-to-br from-[#ffe66d] via-[#ffffff] to-[#b8860b] shadow-md shrink-0">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1f2937] via-[#0f172a] to-[#3b2e0a] flex items-center justify-center text-[#ffe600] font-extrabold text-2xl sm:text-3xl select-none">
                  {user.displayName.slice(0, 1).toUpperCase()}
                </div>
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#7e8590] to-[#525866] text-white text-[11px] font-bold shadow-sm">
                  <Award className="w-3.5 h-3.5 text-[#ffe66d]" />
                  <span>VIP{user.vipLevel}</span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="text-lg font-extrabold text-slate-900 truncate leading-tight">
                    {user.displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleCopyText(user.uid)}
                    aria-label="UID কপি করুন"
                    className="p-1 rounded-md hover:bg-black/10 text-slate-700 cursor-pointer shrink-0"
                  >
                    {copiedKey ? (
                      <Check className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs font-medium text-slate-600 font-mono-num">
                  Joined: {joinDate} · UID: {user.uid}
                </p>
              </div>
            </div>

            {/* Balance row */}
            <div className="relative mt-4 flex items-center justify-between">
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono-num text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    ৳ {formatBDT(totalBalance)}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-[11px] font-semibold">
                  <span className="text-emerald-700">
                    বোনাস: ৳{formatBDT(user.bonusBalance)}
                  </span>
                  <span className="text-slate-400">|</span>
                  <span className="text-slate-600">
                    মেইন: ৳{formatBDT(user.mainBalance)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRefresh}
                aria-label="ব্যালেন্স রিফ্রেশ"
                className="w-9 h-9 rounded-full bg-white/75 hover:bg-white text-slate-600 flex items-center justify-center shadow-sm cursor-pointer shrink-0"
              >
                <RotateCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* 3 Action Pill Buttons: Deposit / Withdrawal / Bank Account */}
            <div className="relative grid grid-cols-3 gap-2 mt-4">
              <button
                type="button"
                onClick={() => onOpenWallet('deposit')}
                className="h-9 sm:h-10 rounded-full bg-gradient-to-b from-white to-[#f1f3f5] border border-white/90 shadow-[0_3px_8px_rgba(15,23,42,0.14)] text-slate-900 text-xs sm:text-[13px] font-bold hover:brightness-95 active:scale-[0.98] cursor-pointer"
              >
                Deposit
              </button>
              <button
                type="button"
                onClick={() => onOpenWallet('withdraw')}
                className="h-9 sm:h-10 rounded-full bg-gradient-to-b from-white to-[#f1f3f5] border border-white/90 shadow-[0_3px_8px_rgba(15,23,42,0.14)] text-slate-900 text-xs sm:text-[13px] font-bold hover:brightness-95 active:scale-[0.98] cursor-pointer"
              >
                Withdrawal
              </button>
              <button
                type="button"
                onClick={() => setActiveSheet('bank')}
                className="h-9 sm:h-10 rounded-full bg-gradient-to-b from-white to-[#f1f3f5] border border-white/90 shadow-[0_3px_8px_rgba(15,23,42,0.14)] text-slate-900 text-[11px] sm:text-xs font-bold leading-tight px-1 hover:brightness-95 active:scale-[0.98] cursor-pointer"
              >
                Bank Account
              </button>
            </div>
          </>
        ) : (
          <div className="relative space-y-3 py-1">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#ffe600] to-[#c99200] flex items-center justify-center text-[#141100] shadow-md shrink-0">
                <Gift className="w-8 h-8" />
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141100] text-[#ffe600] text-[10px] font-extrabold">
                  <Sparkles className="w-3 h-3" />
                  <span>ফ্রি সাইন-আপ বোনাস</span>
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5 leading-tight">
                  সাইন আপেই ৳{SIGNUP_BONUS_AMOUNT} ডেমো বোনাস!
                </h2>
                <p className="text-[11px] text-slate-600 leading-snug">
                  অ্যাকাউন্ট খুলেই ৫০ পয়সা থেকে MAX বেটে সব গেমে রিয়েল ফিল উপভোগ করুন।
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="h-10 rounded-full bg-white border border-slate-300 text-slate-900 text-sm font-extrabold shadow-sm cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="btn-gold-gloss h-10 rounded-full text-sm font-extrabold text-[#141100] shadow-sm cursor-pointer"
              >
                Register (৳{SIGNUP_BONUS_AMOUNT})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* === MEMBER CENTER 4x4 GRID SHEET === */}
      <div className="relative rounded-b-3xl bg-white text-slate-800 px-3 sm:px-5 pt-5 pb-6 shadow-xl">
        {/* Overlapping "Member Center" pill header */}
        <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#e6e7eb] text-slate-800 text-xs font-bold mb-4 shadow-sm">
          Member Center
        </div>

        {/* 4x4 Category Grid */}
        <div className="grid grid-cols-4 gap-y-5 gap-x-2">
          {memberItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => openCategory(item.key)}
              className="group flex flex-col items-center text-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
            >
              <div className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#fbf4e0] border border-[#ebd9a7] flex items-center justify-center text-[#c0953c] group-hover:bg-[#f6e8c1] transition-colors shadow-[inset_0_1px_2px_rgba(255,255,255,0.85)]">
                {item.icon}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#e11d2a] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-slate-800 leading-tight px-0.5">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Bonus Quick Play Strip (visible when logged in with bonus) */}
        {user && user.bonusBalance > 0 && (
          <div className="mt-6 rounded-2xl bg-gradient-to-r from-[#fff8dc] via-[#fef0b8] to-[#fff8dc] border border-[#e9c85b] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#5c4200] leading-tight">
                আপনার ৳{formatBDT(user.bonusBalance)} বোনাস রেডি!
              </p>
              <p className="text-[10px] text-[#7a5b0c]">
                যেকোনো গেমে ৳0.50 থেকে MAX বেটে এখনই খেলুন।
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenGames}
              className="btn-gold-gloss h-8 px-3 rounded-full text-[11px] font-extrabold text-[#141100] shrink-0 cursor-pointer"
            >
              খেলুন
            </button>
          </div>
        )}

        <p className="mt-5 text-[10px] text-center text-slate-400 leading-relaxed">
          ভার্চুয়াল ডেমো বিনোদন অ্যাপ · সকল ব্যালেন্স, বোনাস ও লেনদেন শুধুমাত্র আপনার ডিভাইসে সংরক্ষিত।
        </p>
      </div>

      {/* === INTERACTIVE SUB-SHEET MODAL === */}
      {activeSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[460px] max-h-[86vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#12161b] border border-[#ffd400]/35 text-white shadow-2xl overflow-hidden">
            {/* Sheet Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#1a1f26] border-b border-white/10 shrink-0">
              <h3 className="text-sm sm:text-base font-extrabold text-[#ffe600]">
                {activeSheet === 'rewards' && 'My Rewards · বোনাস ও পুরস্কার'}
                {activeSheet === 'bet_history' && 'Bet History · খেলার হিস্ট্রি'}
                {activeSheet === 'pnl' && 'Profit And Loss · লাভ-ক্ষতি'}
                {activeSheet === 'deposit_record' && 'Deposit Record · জমা ও বোনাস'}
                {activeSheet === 'withdraw_record' && 'Withdrawal Record · উত্তোলন'}
                {activeSheet === 'account' && 'My Account · অ্যাকাউন্ট তথ্য'}
                {activeSheet === 'security' && 'Security Center · নিরাপত্তা'}
                {activeSheet === 'bank' && 'Bank Account · ওয়ালেট নম্বর'}
                {activeSheet === 'rebate' && 'Rebate · গেম রিবেট'}
                {activeSheet === 'messages' && 'Internal Message · মেসেজ বক্স'}
                {activeSheet === 'suggestion' && 'Suggestion · মতামত জানান'}
                {activeSheet === 'download' && 'Download App · অ্যাপ ইনস্টল'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-rose-500/30 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sheet Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {/* REWARDS */}
              {activeSheet === 'rewards' && user && (
                <>
                  <div className="rounded-xl bg-gradient-to-br from-[#2a1f05] to-[#171a20] border border-[#ffd400]/45 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#ffe600]">
                        সাইন-আপ ফ্রি বোনাস
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                        চালু আছে
                      </span>
                    </div>
                    <p className="font-mono-num text-2xl font-extrabold text-white">
                      ৳{formatBDT(user.bonusBalance)}
                    </p>
                    <p className="text-[11px] text-zinc-300">
                      নতুন সাইন-আপে ৳{SIGNUP_BONUS_AMOUNT} ভার্চুয়াল ডেমো বোনাস—Aviator, Super Ace, Sugar Teddy সহ সব গেমে ব্যবহারযোগ্য।
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSheet(null);
                        onOpenGames();
                      }}
                      className="btn-gold-gloss w-full h-10 rounded-xl text-xs font-extrabold text-[#141100] cursor-pointer"
                    >
                      বোনাস দিয়ে গেম খেলুন
                    </button>
                  </div>

                  <div className="rounded-xl bg-[#181d24] border border-white/10 p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">দৈনিক চেক-ইন বোনাস</p>
                      <p className="text-[11px] text-zinc-400">প্রতিদিন ফ্রি ৳50 ডেমো বোনাস পান</p>
                    </div>
                    <button
                      type="button"
                      disabled={checkedInToday}
                      onClick={handleDailyCheckIn}
                      className="h-9 px-3.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50 btn-gold-gloss text-[#141100]"
                    >
                      {checkedInToday ? 'নেওয়া হয়েছে' : 'Claim ৳50'}
                    </button>
                  </div>
                </>
              )}

              {/* BET HISTORY */}
              {activeSheet === 'bet_history' && (
                allBets.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-8">
                    এখনো কোনো গেম খেলা হয়নি। হোম থেকে যেকোনো গেম খেলুন!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {allBets.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl bg-[#181d24] border border-white/5 px-3 py-2.5 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-white">{b.gameTitle}</p>
                          <p className="text-[10px] text-zinc-400 font-mono-num">
                            বাজি: ৳{formatBDT(b.betAmount)} ·{' '}
                            {b.multiplier > 0 ? `${b.multiplier}x` : 'হার'}
                          </p>
                        </div>
                        <span
                          className={`font-mono-num font-extrabold ${
                            b.winAmount > 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {b.winAmount > 0
                            ? `+৳${formatBDT(b.winAmount)}`
                            : `-৳${formatBDT(b.betAmount)}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* PROFIT AND LOSS */}
              {activeSheet === 'pnl' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-[#181d24] border border-white/10 p-3">
                      <p className="text-[11px] text-zinc-400">মোট খেলা</p>
                      <p className="font-mono-num text-xl font-extrabold text-white mt-0.5">
                        {allBets.length}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#181d24] border border-white/10 p-3">
                      <p className="text-[11px] text-zinc-400">উইন রেট</p>
                      <p className="font-mono-num text-xl font-extrabold text-[#ffe600] mt-0.5">
                        {winRate}%
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#181d24] border border-white/10 p-3">
                      <p className="text-[11px] text-zinc-400">মোট বাজি</p>
                      <p className="font-mono-num text-lg font-bold text-white mt-0.5">
                        ৳{formatBDT(totalBetAmt)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#181d24] border border-white/10 p-3">
                      <p className="text-[11px] text-zinc-400">মোট জয়</p>
                      <p className="font-mono-num text-lg font-bold text-emerald-400 mt-0.5">
                        ৳{formatBDT(totalWinAmt)}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-gradient-to-r from-[#1c2128] to-[#14171c] border border-[#ffd400]/35 p-4 flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-200">নেট লাভ / ক্ষতি (ডেমো)</span>
                    <span
                      className={`font-mono-num text-xl font-extrabold ${
                        netPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {netPnL >= 0 ? `+৳${formatBDT(netPnL)}` : `-৳${formatBDT(Math.abs(netPnL))}`}
                    </span>
                  </div>
                </div>
              )}

              {/* DEPOSIT RECORD */}
              {activeSheet === 'deposit_record' && (
                depositTxs.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-8">
                    কোনো জমা বা বোনাস রেকর্ড পাওয়া যায়নি।
                  </p>
                ) : (
                  <div className="space-y-2">
                    {depositTxs.map((tx) => (
                      <div
                        key={tx.id}
                        className="rounded-xl bg-[#181d24] border border-white/5 px-3 py-2.5 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <ArrowDownLeft className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-bold text-white truncate">{tx.note}</p>
                            <p className="text-[10px] text-zinc-400 font-mono-num">
                              {tx.trxId} · {tx.createdAt.slice(0, 10)}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-num font-extrabold text-emerald-400 shrink-0">
                          +৳{formatBDT(tx.amount + (tx.bonusAmount ?? 0))}
                        </span>
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* WITHDRAW RECORD */}
              {activeSheet === 'withdraw_record' && (
                withdrawTxs.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-8">
                    এখনো কোনো উত্তোলনের রেকর্ড নেই।
                  </p>
                ) : (
                  <div className="space-y-2">
                    {withdrawTxs.map((tx) => (
                      <div
                        key={tx.id}
                        className="rounded-xl bg-[#181d24] border border-white/5 px-3 py-2.5 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <ArrowUpRight className="w-4 h-4 text-amber-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-bold text-white truncate">{tx.note}</p>
                            <p className="text-[10px] text-zinc-400 font-mono-num">
                              {tx.trxId} · {tx.createdAt.slice(0, 10)}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-num font-extrabold text-amber-300 shrink-0">
                          -৳{formatBDT(tx.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* MY ACCOUNT */}
              {activeSheet === 'account' && user && (
                <form onSubmit={handleSaveName} className="space-y-3">
                  <div className="rounded-xl bg-[#181d24] border border-white/10 p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">UID</span>
                      <span className="font-mono-num font-bold text-[#ffe600]">{user.uid}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">লগইন আইডি</span>
                      <span className="font-mono-num text-white">{user.identifier}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">যোগদানের তারিখ</span>
                      <span className="font-mono-num text-white">{joinDate}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-300 mb-1">প্রদর্শিত নাম</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#0b0d0e] border border-white/15 text-sm text-white focus:outline-none focus:border-[#ffd400]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-gold-gloss w-full h-10 rounded-xl text-sm font-extrabold text-[#141100] cursor-pointer"
                  >
                    নাম সেভ করুন
                  </button>
                </form>
              )}

              {/* SECURITY CENTER */}
              {activeSheet === 'security' && (
                <form onSubmit={handleChangePassword} className="space-y-3">
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3 py-2 text-xs text-emerald-200 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>ডেমো অ্যাকাউন্ট লোকাল স্টোরেজে সুরক্ষিত আছে।</span>
                  </div>
                  <input
                    type="password"
                    placeholder="বর্তমান পাসওয়ার্ড"
                    value={oldPass}
                    onChange={(e) => setOldPass(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#0b0d0e] border border-white/15 text-sm text-white"
                  />
                  <input
                    type="password"
                    placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর)"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#0b0d0e] border border-white/15 text-sm text-white"
                  />
                  <input
                    type="password"
                    placeholder="নতুন পাসওয়ার্ড নিশ্চিত করুন"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#0b0d0e] border border-white/15 text-sm text-white"
                  />
                  <button
                    type="submit"
                    className="btn-gold-gloss w-full h-10 rounded-xl text-sm font-extrabold text-[#141100] cursor-pointer"
                  >
                    পাসওয়ার্ড পরিবর্তন করুন
                  </button>
                </form>
              )}

              {/* BANK ACCOUNT (bKash/Nagad demo list) */}
              {activeSheet === 'bank' && (
                <div className="space-y-3">
                  <p className="text-[11px] text-zinc-400">
                    শুধুমাত্র ভার্চুয়াল ডেমো সিমুলেশনের জন্য আপনার পছন্দের বিকাশ/নগদ নম্বর সংরক্ষণ করুন।
                  </p>
                  <form onSubmit={handleSaveBank} className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBankMethod('bkash')}
                        className={`h-9 rounded-xl text-xs font-bold border cursor-pointer ${
                          bankMethod === 'bkash'
                            ? 'bg-pink-600/25 border-pink-400 text-pink-200'
                            : 'bg-[#181d24] border-white/10 text-zinc-300'
                        }`}
                      >
                        বিকাশ
                      </button>
                      <button
                        type="button"
                        onClick={() => setBankMethod('nagad')}
                        className={`h-9 rounded-xl text-xs font-bold border cursor-pointer ${
                          bankMethod === 'nagad'
                            ? 'bg-orange-600/25 border-orange-400 text-orange-200'
                            : 'bg-[#181d24] border-white/10 text-zinc-300'
                        }`}
                      >
                        নগদ
                      </button>
                    </div>
                    <input
                      type="tel"
                      placeholder="নম্বর (01XXXXXXXXX)"
                      value={bankNumber}
                      onChange={(e) => setBankNumber(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#0b0d0e] border border-white/15 text-sm text-white font-mono-num"
                    />
                    <input
                      type="text"
                      placeholder="নাম / নোট (ঐচ্ছিক)"
                      value={bankLabel}
                      onChange={(e) => setBankLabel(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#0b0d0e] border border-white/15 text-sm text-white"
                    />
                    <button
                      type="submit"
                      className="btn-gold-gloss w-full h-10 rounded-xl text-xs font-extrabold text-[#141100] cursor-pointer"
                    >
                      + ওয়ালেট যোগ করুন
                    </button>
                  </form>

                  {bankEntries.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-white/10">
                      {bankEntries.map((b) => (
                        <div
                          key={b.number}
                          className="rounded-xl bg-[#181d24] border border-white/10 px-3 py-2 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <Landmark className="w-4 h-4 text-[#ffe600]" />
                            <div>
                              <p className="font-bold text-white">{b.label}</p>
                              <p className="font-mono-num text-zinc-400 text-[11px]">{b.number}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteBank(b.number)}
                            className="text-rose-400 hover:text-rose-300 text-[11px] font-bold cursor-pointer"
                          >
                            মুছুন
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* REBATE */}
              {activeSheet === 'rebate' && user && (
                <div className="space-y-3 text-center">
                  <div className="rounded-2xl bg-gradient-to-br from-[#231b06] to-[#161a20] border border-[#ffd400]/45 p-5 space-y-2">
                    <p className="text-xs text-zinc-300">০.৫% দৈনিক গেম রিবেট (ডেমো)</p>
                    <p className="font-mono-num text-3xl font-extrabold text-[#ffe600]">
                      ৳{formatBDT(estimatedRebate)}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      মোট বেটিং ভলিউম: ৳{formatBDT(user.totalWagered)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={rebateClaimedToday}
                    onClick={handleClaimRebate}
                    className="btn-gold-gloss w-full h-11 rounded-xl text-sm font-extrabold text-[#141100] cursor-pointer disabled:opacity-50"
                  >
                    {rebateClaimedToday ? 'আজকের রিবেট নেওয়া হয়েছে' : 'রিবেট সংগ্রহ করুন'}
                  </button>
                </div>
              )}

              {/* INTERNAL MESSAGE */}
              {activeSheet === 'messages' && (
                <div className="space-y-2.5">
                  {WELCOME_MESSAGES.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl bg-[#181d24] border border-[#ffd400]/20 p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-extrabold text-[#ffe600]">{m.title}</h4>
                        <span className="text-[10px] text-zinc-400 shrink-0">{m.time}</span>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">{m.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* SUGGESTION */}
              {activeSheet === 'suggestion' && (
                <form onSubmit={handleSuggestionSubmit} className="space-y-3">
                  <p className="text-xs text-zinc-300">
                    কোন নতুন গেম বা ফিচার যোগ করলে আপনার ভালো লাগবে? লিখে জানান।
                  </p>
                  <textarea
                    rows={4}
                    placeholder="আপনার মতামত লিখুন..."
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#0b0d0e] border border-white/15 text-sm text-white focus:outline-none focus:border-[#ffd400]"
                  />
                  <button
                    type="submit"
                    className="btn-gold-gloss w-full h-10 rounded-xl text-sm font-extrabold text-[#141100] cursor-pointer"
                  >
                    মতামত পাঠান
                  </button>
                </form>
              )}

              {/* DOWNLOAD */}
              {activeSheet === 'download' && (
                <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
                  <div className="rounded-xl bg-[#181d24] border border-[#ffd400]/30 p-4 space-y-2">
                    <p className="font-extrabold text-[#ffe600] text-sm">
                      599bet Android App (APK)
                    </p>
                    <p>
                      আপনার ব্রাউজারের মেনু থেকে <strong>"Add to Home screen"</strong> চাপ দিলে এটি মোবাইল অ্যাপের মতো চালু হবে।
                    </p>
                    <p className="text-zinc-400 text-[11px]">
                      এছাড়াও GitHub Actions ওয়ার্কফ্লো থেকে সরাসরি Android APK বিল্ড ও ডাউনলোড করা যাবে।
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
