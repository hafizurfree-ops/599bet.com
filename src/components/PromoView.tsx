import React from 'react';
import { CalendarCheck, CheckCircle2, Coins, Gift, Users } from 'lucide-react';
import { UserAccount } from '../types';
import { addTransaction, formatBDT, generateTrxId, getTodayKey } from '../utils/storage';
import { BkashMark, NagadMark } from './GameArtwork';

interface PromoViewProps {
  user: UserAccount | null;
  onRequireAuth: () => void;
  onOpenDepositWithBonus: () => void;
  onOpenAgent: () => void;
  onUpdateUser: (updated: UserAccount) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const PromoView: React.FC<PromoViewProps> = ({
  user,
  onRequireAuth,
  onOpenDepositWithBonus,
  onOpenAgent,
  onUpdateUser,
  onToast,
}) => {
  const today = getTodayKey();
  const checkedInToday = user?.lastDailyCheckIn === today;
  const cashbackClaimedToday = user?.lastCashbackClaim === today;

  const estimatedCashback = user
    ? Math.max(25, Math.min(2000, Math.round(user.totalWagered * 0.05)))
    : 50;

  const handleDailyCheckIn = () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    if (checkedInToday) {
      onToast('info', 'আজকের দৈনিক বোনাস ইতিমধ্যেই নেওয়া হয়েছে।');
      return;
    }
    const reward = 50;
    const updated: UserAccount = {
      ...user,
      bonusBalance: user.bonusBalance + reward,
      lastDailyCheckIn: today,
    };
    addTransaction({
      id: `tx_${Date.now()}`,
      userId: user.id,
      type: 'bonus',
      amount: reward,
      trxId: generateTrxId('DL'),
      status: 'completed',
      note: 'দৈনিক লগইন রিওয়ার্ড বোনাস',
      createdAt: new Date().toISOString(),
    });
    onUpdateUser(updated);
    onToast('success', 'অভিনন্দন! দৈনিক লগইন বোনাস ৳50 যোগ হয়েছে।');
  };

  const handleCashbackClaim = () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    if (cashbackClaimedToday) {
      onToast('info', 'আজকের ক্যাশব্যাক ইতিমধ্যেই দাবি করা হয়েছে।');
      return;
    }
    const updated: UserAccount = {
      ...user,
      mainBalance: user.mainBalance + estimatedCashback,
      lastCashbackClaim: today,
    };
    addTransaction({
      id: `tx_${Date.now()}`,
      userId: user.id,
      type: 'cashback',
      amount: estimatedCashback,
      trxId: generateTrxId('CB'),
      status: 'completed',
      note: 'দৈনিক ৫% ক্যাশব্যাক বোনাস',
      createdAt: new Date().toISOString(),
    });
    onUpdateUser(updated);
    onToast('success', `ক্যাশব্যাক ৳${formatBDT(estimatedCashback)} মেইন ওয়ালেটে যোগ হয়েছে!`);
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#ffe600]">প্রমোশন ও বোনাস</h1>
          <p className="text-xs text-zinc-400">সকল এক্সক্লুসিভ বোনাস অফার ও দৈনিক রিওয়ার্ড</p>
        </div>
        <div className="flex items-center gap-1.5">
          <BkashMark className="w-6 h-6" />
          <NagadMark className="w-6 h-6" />
        </div>
      </div>

      {/* Hero Promo Card: 100% First Deposit Bonus */}
      <div className="rounded-2xl bg-gradient-to-br from-[#3b2904] via-[#1f1606] to-[#0e0c08] border border-[#ffd400]/55 p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#ffe600] mb-1">প্রথম জমা বিশেষ অফার</p>
            <h2 className="text-2xl font-extrabold text-white leading-tight">
              ১০০% প্রথম জমা বোনাস!
            </h2>
            <p className="text-xs sm:text-sm text-zinc-200 mt-1.5 leading-relaxed">
              বিকাশ অথবা নগদ দিয়ে প্রথমবার ৳২০০ থেকে ৳১০,০০০ পর্যন্ত জমা করুন এবং সাথে সাথে দ্বিগুণ ব্যালেন্স পেয়ে যান।
            </p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-[#ffd400]/20 border border-[#ffd400]/50 flex items-center justify-center shrink-0">
            <Gift className="w-8 h-8 text-[#ffe600]" />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {user?.firstDepositClaimed ? (
            <span className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              ইতিমধ্যেই দাবি করা হয়েছে
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenDepositWithBonus}
              className="btn-gold-gloss h-11 px-6 rounded-xl text-sm font-extrabold cursor-pointer"
            >
              এখনই দাবি করুন
            </button>
          )}
          <span className="text-xs text-zinc-400">সর্বোচ্চ ৳১০,০০০ · টার্নওভার মাত্র ৩x</span>
        </div>
      </div>

      {/* Secondary Promo Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Daily Check-In */}
        <div className="rounded-2xl bg-[#15181c] border border-white/10 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-[#ffe600] flex items-center justify-center mb-2.5">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">দৈনিক লগইন রিওয়ার্ড</h3>
            <p className="text-xs text-zinc-400 mt-1">
              প্রতিদিন লগইন করে বিনামূল্যে ৳50 ডেমো বোনাস গ্রহণ করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={handleDailyCheckIn}
            className={`h-10 rounded-xl text-xs font-bold cursor-pointer ${
              checkedInToday
                ? 'bg-zinc-800 text-zinc-400'
                : 'btn-gold-gloss text-[#141100]'
            }`}
          >
            {checkedInToday ? 'আজ নেওয়া হয়েছে ✓' : '৳50 বোনাস নিন'}
          </button>
        </div>

        {/* Daily Cashback */}
        <div className="rounded-2xl bg-[#15181c] border border-white/10 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2.5">
              <Coins className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">দৈনিক ৫% ক্যাশব্যাক</h3>
            <p className="text-xs text-zinc-400 mt-1">
              প্রতিদিনের গেমিং অ্যাক্টিভিটির উপর ইনস্ট্যান্ট ক্যাশব্যাক দাবি করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={handleCashbackClaim}
            className={`h-10 rounded-xl text-xs font-bold cursor-pointer ${
              cashbackClaimedToday
                ? 'bg-zinc-800 text-zinc-400'
                : 'btn-silver-gloss text-white'
            }`}
          >
            {cashbackClaimedToday
              ? 'আজ দাবি করা হয়েছে ✓'
              : `৳${formatBDT(estimatedCashback)} ক্যাশব্যাক নিন`}
          </button>
        </div>

        {/* Invite Friends */}
        <div className="rounded-2xl bg-[#15181c] border border-white/10 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center mb-2.5">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">বন্ধু আমন্ত্রণে ৳300</h3>
            <p className="text-xs text-zinc-400 mt-1">
              প্রতিটি আমন্ত্রণে ৳300, জমাতে 0.5% এবং বাজিতে 1% কমিশন পান।
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAgent}
            className="h-10 rounded-xl bg-[#272c34] hover:bg-[#323842] border border-[#ffd400]/40 text-[#ffe600] text-xs font-bold cursor-pointer"
          >
            রেফারেল লিংক দেখুন
          </button>
        </div>
      </div>
    </div>
  );
};
