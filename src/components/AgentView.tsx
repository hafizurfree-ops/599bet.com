import React, { useState } from 'react';
import { Check, Copy, Share2, Users, Wallet } from 'lucide-react';
import { UserAccount } from '../types';
import { addTransaction, formatBDT, generateTrxId } from '../utils/storage';

interface AgentViewProps {
  user: UserAccount | null;
  onRequireAuth: () => void;
  onUpdateUser: (updated: UserAccount) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AgentView: React.FC<AgentViewProps> = ({
  user,
  onRequireAuth,
  onUpdateUser,
  onToast,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);

  const referralCode = user?.referralCode || 'BET599 VIP';
  const shareUrl = `https://599bet.com/?ref=${referralCode}`;

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignored in restricted sandboxes
    }
    setCopiedCode(true);
    onToast('success', `${label} কপি হয়েছে!`);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleClaimCommission = () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    if (user.commissionBalance <= 0) {
      onToast('info', 'এখনো কোনো উত্তোলনযোগ্য কমিশন নেই।');
      return;
    }
    const amt = user.commissionBalance;
    const updated: UserAccount = {
      ...user,
      mainBalance: user.mainBalance + amt,
      commissionBalance: 0,
    };
    addTransaction({
      id: `tx_${Date.now()}`,
      userId: user.id,
      type: 'referral',
      amount: amt,
      trxId: generateTrxId('RF'),
      status: 'completed',
      note: 'এজেন্ট রেফারেল কমিশন ট্রান্সফার',
      createdAt: new Date().toISOString(),
    });
    onUpdateUser(updated);
    onToast('success', `৳${formatBDT(amt)} কমিশন মেইন ওয়ালেটে যোগ হয়েছে!`);
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#ffe600]">এজেন্ট ও রেফারেল</h1>
        <p className="text-xs text-zinc-400">বন্ধুদের আমন্ত্রণ জানিয়ে আজীবন কমিশন আয় করুন</p>
      </div>

      {/* 3 Benefit Strip matching screenshot banner */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-gradient-to-b from-[#2b2007] to-[#151208] border border-[#ffd400]/45 p-3 text-center">
          <p className="font-mono-num text-xl sm:text-2xl font-extrabold text-[#ffe600]">৳300</p>
          <p className="text-[11px] sm:text-xs text-zinc-200 mt-1">প্রতিটি আমন্ত্রণে</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-b from-[#2b2007] to-[#151208] border border-[#ffd400]/45 p-3 text-center">
          <p className="font-mono-num text-xl sm:text-2xl font-extrabold text-[#ffe600]">0.5%</p>
          <p className="text-[11px] sm:text-xs text-zinc-200 mt-1">প্রতিটি জমায়েতের</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-b from-[#2b2007] to-[#151208] border border-[#ffd400]/45 p-3 text-center">
          <p className="font-mono-num text-xl sm:text-2xl font-extrabold text-[#ffe600]">1%</p>
          <p className="text-[11px] sm:text-xs text-zinc-200 mt-1">প্রতিটি বাজিতে</p>
        </div>
      </div>

      {/* Referral stats & transfer */}
      <div className="rounded-2xl bg-[#15181c] border border-white/10 p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-black/40 p-3 border border-white/5">
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs">
              <Users className="w-4 h-4 text-[#ffd400]" />
              <span>মোট আমন্ত্রিত বন্ধু</span>
            </div>
            <p className="font-mono-num text-2xl font-extrabold text-white mt-1">
              {user?.invitedCount ?? 0}
            </p>
          </div>
          <div className="rounded-xl bg-black/40 p-3 border border-white/5">
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs">
              <Wallet className="w-4 h-4 text-emerald-400" />
              <span>দাবিযোগ্য কমিশন</span>
            </div>
            <p className="font-mono-num text-2xl font-extrabold text-emerald-400 mt-1">
              ৳{formatBDT(user?.commissionBalance ?? 0)}
            </p>
          </div>
        </div>

        {user ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0b0d0e] border border-[#30363d] p-3">
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-400">আপনার রেফারেল কোড</p>
                <p className="font-mono-num text-base font-extrabold text-[#ffe600] truncate">
                  {user.referralCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(user.referralCode, 'রেফারেল কোড')}
                className="btn-gold-gloss h-9 px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>কপি</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0b0d0e] border border-[#30363d] p-3">
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-400">রেফারেল লিংক</p>
                <p className="font-mono-num text-xs text-zinc-200 truncate">{shareUrl}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(shareUrl, 'রেফারেল লিংক')}
                className="btn-silver-gloss h-9 px-3.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>শেয়ার</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleClaimCommission}
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold cursor-pointer transition-colors"
            >
              কমিশন মেইন ওয়ালেটে নিন
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onRequireAuth}
            className="w-full h-11 rounded-xl btn-gold-gloss text-[#141100] text-sm font-bold cursor-pointer"
          >
            রেফারেল কোড পেতে লগইন / রেজিস্টার করুন
          </button>
        )}
      </div>
    </div>
  );
};
