import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Crown,
  Headphones,
  Heart,
  History,
  LogOut,
  ShieldCheck,
  User,
} from 'lucide-react';
import { UserAccount } from '../types';
import { formatBDT, getBetHistory } from '../utils/storage';

interface MemberViewProps {
  user: UserAccount | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenWallet: (tab: 'deposit' | 'withdraw' | 'history') => void;
  onOpenFavorites: () => void;
  onOpenSupport: () => void;
  onLogout: () => void;
}

export const MemberView: React.FC<MemberViewProps> = ({
  user,
  onOpenAuth,
  onOpenWallet,
  onOpenFavorites,
  onOpenSupport,
  onLogout,
}) => {
  if (!user) {
    return (
      <div className="rounded-2xl bg-[#15181c] border border-[#ffd400]/30 p-6 text-center space-y-4 my-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-b from-[#ffd400]/25 to-black/60 border border-[#ffd400]/50 flex items-center justify-center text-[#ffe600]">
          <User className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">আপনার অ্যাকাউন্টে লগইন করুন</h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            নতুন রেজিস্ট্রেশনে প্রথম জমার উপরে ১০০% বোনাস ও বিকাশ/নগদ ওয়ালেট সুবিধা পান।
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="btn-silver-gloss h-11 rounded-xl text-sm font-bold text-white cursor-pointer"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="btn-gold-gloss h-11 rounded-xl text-sm font-bold text-[#141100] cursor-pointer"
          >
            Register
          </button>
        </div>
      </div>
    );
  }

  const totalBalance = user.mainBalance + user.bonusBalance;
  const bets = getBetHistory(user.id).slice(0, 6);
  const turnoverPct =
    user.turnoverRequired > 0
      ? Math.min(100, Math.round((user.turnoverCompleted / user.turnoverRequired) * 100))
      : 100;

  return (
    <div className="space-y-4 pb-6">
      {/* Profile Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-[#231b08] via-[#15181c] to-[#0f1114] border border-[#ffd400]/40 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-13 h-13 rounded-full bg-gradient-to-br from-[#fff066] to-[#b87e00] flex items-center justify-center text-[#141100] font-extrabold text-xl shrink-0">
              {user.displayName.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-white truncate">{user.displayName}</h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ffe600]">
                  <Crown className="w-3.5 h-3.5" />
                  VIP {user.vipLevel}
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono-num">
                UID: {user.uid} · {user.identifier}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="লগআউট"
            className="h-9 px-3 rounded-lg bg-white/10 hover:bg-rose-500/25 text-zinc-200 hover:text-rose-200 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট</span>
          </button>
        </div>

        {/* Balance summary */}
        <div className="grid grid-cols-3 gap-2.5 mt-4 pt-4 border-t border-white/10">
          <div>
            <p className="text-[11px] text-zinc-400">মোট ব্যালেন্স</p>
            <p className="font-mono-num text-base sm:text-lg font-extrabold text-[#ffe600]">
              ৳{formatBDT(totalBalance)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-400">মেইন ওয়ালেট</p>
            <p className="font-mono-num text-base sm:text-lg font-bold text-white">
              ৳{formatBDT(user.mainBalance)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-400">বোনাস ওয়ালেট</p>
            <p className="font-mono-num text-base sm:text-lg font-bold text-emerald-400">
              ৳{formatBDT(user.bonusBalance)}
            </p>
          </div>
        </div>

        {/* Turnover bar */}
        {user.turnoverRequired > 0 && (
          <div className="mt-3 pt-3 border-t border-white/10">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-zinc-300">বোনাস টার্নওভার অগ্রগতি</span>
              <span className="font-mono-num text-[#ffe600] font-bold">
                ৳{formatBDT(Math.min(user.turnoverCompleted, user.turnoverRequired))} / ৳{formatBDT(user.turnoverRequired)} ({turnoverPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-black/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ffd400] to-emerald-400 transition-all"
                style={{ width: `${turnoverPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Deposit / Withdraw buttons */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <button
            type="button"
            onClick={() => onOpenWallet('deposit')}
            className="btn-gold-gloss h-11 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>ডিপোজিট</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenWallet('withdraw')}
            className="btn-silver-gloss h-11 rounded-xl text-sm font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>উত্তোলন</span>
          </button>
        </div>
      </div>

      {/* Quick Action Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => onOpenWallet('history')}
          className="rounded-xl bg-[#15181c] hover:bg-[#1c2127] border border-white/10 p-3.5 flex flex-col items-center gap-1.5 cursor-pointer transition-colors"
        >
          <History className="w-5 h-5 text-[#ffe600]" />
          <span className="text-xs font-bold text-white">লেনদেন হিস্ট্রি</span>
        </button>
        <button
          type="button"
          onClick={onOpenFavorites}
          className="rounded-xl bg-[#15181c] hover:bg-[#1c2127] border border-white/10 p-3.5 flex flex-col items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Heart className="w-5 h-5 text-rose-400" />
          <span className="text-xs font-bold text-white">পছন্দের গেম</span>
        </button>
        <button
          type="button"
          onClick={onOpenSupport}
          className="rounded-xl bg-[#15181c] hover:bg-[#1c2127] border border-white/10 p-3.5 flex flex-col items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Headphones className="w-5 h-5 text-sky-400" />
          <span className="text-xs font-bold text-white">২৪/৭ সাপোর্ট</span>
        </button>
        <div className="rounded-xl bg-[#15181c] border border-white/10 p-3.5 flex flex-col items-center gap-1.5">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold text-white">নিরাপদ ডেমো</span>
        </div>
      </div>

      {/* Recent Bet Records */}
      <div className="rounded-2xl bg-[#15181c] border border-white/10 p-4">
        <h3 className="text-sm font-bold text-white mb-3">সাম্প্রতিক গেম হিস্ট্রি</h3>
        {bets.length === 0 ? (
          <p className="text-xs text-zinc-400 text-center py-4">
            এখনো কোনো গেম খেলা হয়নি। হোম থেকে যেকোনো গেম খেলুন!
          </p>
        ) : (
          <div className="space-y-2">
            {bets.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between text-xs py-2 border-b border-white/5 last:border-0"
              >
                <div>
                  <p className="font-bold text-white">{b.gameTitle}</p>
                  <p className="text-[11px] text-zinc-500 font-mono-num">
                    বাজি: ৳{formatBDT(b.betAmount)} · {b.multiplier > 0 ? `${b.multiplier}x` : 'হার'}
                  </p>
                </div>
                <span
                  className={`font-mono-num font-bold ${
                    b.winAmount > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {b.winAmount > 0 ? `+৳${formatBDT(b.winAmount)}` : `-৳${formatBDT(b.betAmount)}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
