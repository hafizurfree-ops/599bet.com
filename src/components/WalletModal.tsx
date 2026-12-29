import React, { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  Gift,
  History,
  Info,
  X,
} from 'lucide-react';
import {
  DEPOSIT_PRESETS,
  FIRST_DEPOSIT_MAX_BONUS,
  PAYMENT_CHANNELS,
  TURNOVER_MULTIPLIER,
} from '../data/games';
import { PaymentMethod, TransactionRecord, UserAccount } from '../types';
import {
  addTransaction,
  formatBDT,
  generateTrxId,
  getTransactions,
  validateBdPhone,
} from '../utils/storage';
import { BkashMark, NagadMark } from './GameArtwork';

interface WalletModalProps {
  open: boolean;
  initialTab: 'deposit' | 'withdraw' | 'history';
  preselectBonus?: boolean;
  user: UserAccount;
  onClose: () => void;
  onUpdateUser: (updated: UserAccount) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  open,
  initialTab,
  preselectBonus,
  user,
  onClose,
  onUpdateUser,
  onToast,
}) => {
  const [tab, setTab] = useState<'deposit' | 'withdraw' | 'history'>(initialTab);
  const [method, setMethod] = useState<PaymentMethod>('bkash');
  const [amountInput, setAmountInput] = useState('1000');
  const [senderNumber, setSenderNumber] = useState(
    validateBdPhone(user.identifier) ? user.identifier : ''
  );
  const [trxId, setTrxId] = useState('');
  const [claimBonus, setClaimBonus] = useState(!user.firstDepositClaimed);
  const [copied, setCopied] = useState(false);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setClaimBonus(preselectBonus !== undefined ? !user.firstDepositClaimed && preselectBonus : !user.firstDepositClaimed);
      setTransactions(getTransactions(user.id));
      if (validateBdPhone(user.identifier) && !senderNumber) {
        setSenderNumber(user.identifier);
      }
    }
  }, [open, initialTab, preselectBonus, user.id, user.firstDepositClaimed, user.identifier]);

  if (!open) return null;

  const channel = PAYMENT_CHANNELS[method];
  const parsedAmount = Math.max(0, Number(amountInput) || 0);
  const eligibleForFirstBonus = !user.firstDepositClaimed;
  const appliedBonus =
    eligibleForFirstBonus && claimBonus
      ? Math.min(parsedAmount, FIRST_DEPOSIT_MAX_BONUS)
      : 0;
  const totalDepositCredit = parsedAmount + appliedBonus;

  const totalBalance = user.mainBalance + user.bonusBalance;
  const turnoverRemaining = Math.max(0, user.turnoverRequired - user.turnoverCompleted);
  const withdrawableAmount =
    turnoverRemaining <= 0 ? totalBalance : Math.max(0, user.mainBalance);

  const handleCopyAgent = async () => {
    const num = channel.agentNumber.replace('-', '');
    try {
      await navigator.clipboard.writeText(num);
    } catch {
      // Fallback ignored inside restricted frames
    }
    setCopied(true);
    onToast('success', `${channel.nameBn} নম্বর কপি হয়েছে: ${num}`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount < channel.minDeposit || parsedAmount > channel.maxDeposit) {
      onToast(
        'error',
        `ডিপোজিটের পরিমাণ ৳${formatBDT(channel.minDeposit)} থেকে ৳${formatBDT(channel.maxDeposit)} এর মধ্যে হতে হবে।`
      );
      return;
    }
    if (!validateBdPhone(senderNumber)) {
      onToast('error', `সঠিক ১১ সংখ্যার ${channel.nameBn} নম্বর দিন (01XXXXXXXXX)।`);
      return;
    }
    const cleanTrx = trxId.trim().toUpperCase();
    const finalTrx = cleanTrx || generateTrxId(method === 'bkash' ? 'BK' : 'NG');
    if (cleanTrx && cleanTrx.length < 6) {
      onToast('error', 'সঠিক ট্রানজেকশন আইডি (কমপক্ষে ৬ অক্ষর) দিন অথবা খালি রাখুন।');
      return;
    }

    const bonusTurnover = appliedBonus > 0 ? appliedBonus * TURNOVER_MULTIPLIER : 0;
    const updated: UserAccount = {
      ...user,
      mainBalance: user.mainBalance + parsedAmount,
      bonusBalance: user.bonusBalance + appliedBonus,
      turnoverRequired: user.turnoverRequired + bonusTurnover,
      firstDepositClaimed: user.firstDepositClaimed || appliedBonus > 0,
      totalDeposited: user.totalDeposited + parsedAmount,
      vipLevel: Math.min(10, Math.floor((user.totalDeposited + parsedAmount) / 5000) + 1),
    };

    const tx: TransactionRecord = {
      id: `tx_${Date.now()}`,
      userId: user.id,
      type: 'deposit',
      method,
      amount: parsedAmount,
      bonusAmount: appliedBonus,
      accountNumber: senderNumber.replace(/[-\s]/g, ''),
      trxId: finalTrx,
      status: 'completed',
      note:
        appliedBonus > 0
          ? `${channel.nameBn} ডিপোজিট + ১০০% প্রথম জমা বোনাস`
          : `${channel.nameBn} ডিপোজিট`,
      createdAt: new Date().toISOString(),
    };

    addTransaction(tx);
    onUpdateUser(updated);
    setTransactions(getTransactions(user.id));
    setTrxId('');
    onToast(
      'success',
      appliedBonus > 0
        ? `সফল! ৳${formatBDT(parsedAmount)} জমা ও ৳${formatBDT(appliedBonus)} বোনাস যোগ হয়েছে!`
        : `সফল! ${channel.nameBn} থেকে ৳${formatBDT(parsedAmount)} জমা হয়েছে।`
    );
    setTab('history');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount < channel.minWithdraw || parsedAmount > channel.maxWithdraw) {
      onToast(
        'error',
        `উত্তোলনের পরিমাণ ৳${formatBDT(channel.minWithdraw)} থেকে ৳${formatBDT(channel.maxWithdraw)} এর মধ্যে হতে হবে।`
      );
      return;
    }
    if (!validateBdPhone(senderNumber)) {
      onToast('error', `সঠিক ১১ সংখ্যার ${channel.nameBn} নম্বর দিন যেখানে টাকা নিতে চান।`);
      return;
    }
    if (parsedAmount > withdrawableAmount) {
      onToast(
        'error',
        turnoverRemaining > 0
          ? `টার্নওভার বাকি ৳${formatBDT(turnoverRemaining)}। এখন সর্বোচ্চ ৳${formatBDT(withdrawableAmount)} উত্তোলন করা যাবে।`
          : 'আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই।'
      );
      return;
    }

    let nextMain = user.mainBalance - parsedAmount;
    let nextBonus = user.bonusBalance;
    if (nextMain < 0) {
      nextBonus = Math.max(0, nextBonus + nextMain);
      nextMain = 0;
    }

    const updated: UserAccount = {
      ...user,
      mainBalance: nextMain,
      bonusBalance: nextBonus,
      totalWithdrawn: user.totalWithdrawn + parsedAmount,
    };

    const tx: TransactionRecord = {
      id: `tx_${Date.now()}`,
      userId: user.id,
      type: 'withdraw',
      method,
      amount: parsedAmount,
      accountNumber: senderNumber.replace(/[-\s]/g, ''),
      trxId: generateTrxId(method === 'bkash' ? 'WD' : 'NW'),
      status: 'completed',
      note: `${channel.nameBn} উত্তোলন অনুরোধ সম্পন্ন (ডেমো)`,
      createdAt: new Date().toISOString(),
    };

    addTransaction(tx);
    onUpdateUser(updated);
    setTransactions(getTransactions(user.id));
    onToast(
      'success',
      `৳${formatBDT(parsedAmount)} ${channel.nameBn} উত্তোলন অনুরোধ সফল হয়েছে!`
    );
    setTab('history');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ওয়ালেট — ডিপোজিট ও উত্তোলন"
    >
      <div className="relative w-full sm:max-w-[460px] max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#13161a] border border-[#ffd400]/35 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-[#181c21]">
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">বিকাশ ও নগদ ওয়ালেট</h2>
            <p className="text-xs text-zinc-400">
              মোট ব্যালেন্স:{' '}
              <span className="font-mono-num text-[#ffe600] font-bold">
                ৳{formatBDT(totalBalance)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-zinc-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1.5 px-4 pt-3 pb-2 bg-[#13161a]">
          <button
            type="button"
            onClick={() => setTab('deposit')}
            className={`h-10 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tab === 'deposit'
                ? 'btn-gold-gloss text-[#141100]'
                : 'bg-[#1d2228] text-zinc-300 hover:text-white'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>ডিপোজিট</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('withdraw')}
            className={`h-10 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tab === 'withdraw'
                ? 'btn-silver-gloss text-white'
                : 'bg-[#1d2228] text-zinc-300 hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>উত্তোলন</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`h-10 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tab === 'history'
                ? 'bg-[#2a2f36] text-[#ffe600] border border-[#ffd400]/50'
                : 'bg-[#1d2228] text-zinc-300 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>হিস্ট্রি</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 pb-6 pt-2 space-y-4">
          {(tab === 'deposit' || tab === 'withdraw') && (
            <form
              onSubmit={tab === 'deposit' ? handleDepositSubmit : handleWithdrawSubmit}
              className="space-y-4"
            >
              {/* Payment Method Cards */}
              <div>
                <p className="text-xs font-medium text-zinc-300 mb-2">পেমেন্ট মাধ্যম নির্বাচন করুন</p>
                <div className="grid grid-cols-2 gap-3">
                  {(['bkash', 'nagad'] as PaymentMethod[]).map((id) => {
                    const ch = PAYMENT_CHANNELS[id];
                    const selected = method === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMethod(id)}
                        className={`relative flex items-center gap-2.5 p-3 rounded-xl border-2 transition-all cursor-pointer text-left ${
                          selected
                            ? 'bg-white/10 shadow-lg'
                            : 'bg-[#1a1e24] border-white/10 hover:border-white/25'
                        }`}
                        style={{
                          borderColor: selected ? ch.color : undefined,
                          backgroundColor: selected ? ch.bgSoft : undefined,
                        }}
                      >
                        {id === 'bkash' ? (
                          <BkashMark className="w-9 h-9 shrink-0" />
                        ) : (
                          <NagadMark className="w-9 h-9 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white leading-tight">{ch.nameBn}</p>
                          <p className="text-[11px] text-zinc-300">{ch.nameEn}</p>
                        </div>
                        {selected && (
                          <span
                            className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: ch.color }}
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deposit Agent Number Box */}
              {tab === 'deposit' && (
                <div
                  className="rounded-xl p-3 border"
                  style={{
                    borderColor: `${channel.color}66`,
                    backgroundColor: channel.bgSoft,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-zinc-200 font-medium">
                        {channel.nameBn} {channel.accountType}
                      </p>
                      <p className="font-mono-num text-lg font-extrabold text-white tracking-wider">
                        {channel.agentNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyAgent}
                      className="h-9 px-3 rounded-lg bg-black/50 hover:bg-black/70 border border-white/20 text-xs font-bold text-white flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'কপি হয়েছে' : 'কপি'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-200/90 mt-2 leading-relaxed flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#ffe600]" />
                    <span>{channel.instructionBn}</span>
                  </p>
                </div>
              )}

              {/* Withdraw Balance Breakdown */}
              {tab === 'withdraw' && (
                <div className="rounded-xl bg-[#1a1f25] border border-white/10 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">মেইন ব্যালেন্স</span>
                    <span className="font-mono-num text-white font-bold">
                      ৳{formatBDT(user.mainBalance)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">বোনাস ব্যালেন্স</span>
                    <span className="font-mono-num text-[#ffe600] font-bold">
                      ৳{formatBDT(user.bonusBalance)}
                    </span>
                  </div>
                  <div className="border-t border-white/10 pt-2 flex items-center justify-between text-sm">
                    <span className="text-zinc-200 font-medium">উত্তোলনযোগ্য</span>
                    <span className="font-mono-num text-emerald-400 font-extrabold">
                      ৳{formatBDT(withdrawableAmount)}
                    </span>
                  </div>
                  {turnoverRemaining > 0 && (
                    <div className="text-[11px] text-amber-300 pt-1">
                      বোনাস উত্তোলনের জন্য আরও ৳{formatBDT(turnoverRemaining)} টার্নওভার (গেমে বাজি) বাকি আছে।
                    </div>
                  )}
                </div>
              )}

              {/* Amount Presets */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-zinc-300">
                    পরিমাণ (৳{formatBDT(channel.minDeposit)} - ৳{formatBDT(channel.maxDeposit)})
                  </label>
                  {tab === 'withdraw' && withdrawableAmount >= 200 && (
                    <button
                      type="button"
                      onClick={() => setAmountInput(String(Math.floor(Math.min(withdrawableAmount, channel.maxWithdraw))))}
                      className="text-[11px] font-bold text-[#ffe600] hover:underline cursor-pointer"
                    >
                      সর্বোচ্চ নিন
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                  {DEPOSIT_PRESETS.slice(0, 7).map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmountInput(String(amt))}
                      className={`h-9 rounded-lg font-mono-num text-xs font-bold transition-colors cursor-pointer ${
                        parsedAmount === amt
                          ? 'bg-[#ffd400] text-[#141100]'
                          : 'bg-[#1f242b] text-zinc-200 hover:bg-[#2a313a]'
                      }`}
                    >
                      ৳{formatBDT(amt)}
                    </button>
                  ))}
                  {tab === 'deposit' && (
                    <button
                      type="button"
                      onClick={() => setAmountInput('1000')}
                      className="h-9 rounded-lg text-[11px] font-bold bg-[#ffd400]/15 border border-[#ffd400]/40 text-[#ffe600] cursor-pointer"
                    >
                      জনপ্রিয়
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#ffe600] font-bold text-base">
                    ৳
                  </span>
                  <input
                    type="number"
                    min={200}
                    max={25000}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="পরিমাণ লিখুন"
                    className="w-full h-11 pl-8 pr-4 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none font-mono-num text-base font-bold text-white"
                  />
                </div>
              </div>

              {/* 100% First Deposit Bonus Switch */}
              {tab === 'deposit' && eligibleForFirstBonus && (
                <div className="rounded-xl bg-gradient-to-r from-[#ffd400]/18 to-amber-500/10 border border-[#ffd400]/50 p-3">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={claimBonus}
                      onChange={(e) => setClaimBonus(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#ffd400]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-[#ffe600]">
                        <Gift className="w-4 h-4 shrink-0" />
                        <span>প্রথম জমার উপরে ১০০% বোনাস নিন</span>
                      </div>
                      <p className="text-[11px] text-zinc-300 mt-0.5">
                        সর্বোচ্চ ৳১০,০০০ বোনাস · টার্নওভার মাত্র {TURNOVER_MULTIPLIER}x
                      </p>
                      {claimBonus && parsedAmount > 0 && (
                        <div className="mt-2 pt-2 border-t border-[#ffd400]/25 grid grid-cols-3 gap-2 text-center">
                          <div>
                            <p className="text-[10px] text-zinc-400">জমা</p>
                            <p className="font-mono-num text-xs font-bold text-white">
                              ৳{formatBDT(parsedAmount)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400">১০০% বোনাস</p>
                            <p className="font-mono-num text-xs font-bold text-[#ffe600]">
                              +৳{formatBDT(appliedBonus)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400">মোট পাবেন</p>
                            <p className="font-mono-num text-xs font-extrabold text-emerald-400">
                              ৳{formatBDT(totalDepositCredit)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              )}

              {/* Sender / Receiver Number */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  {tab === 'deposit'
                    ? `আপনার ${channel.nameBn} নম্বর`
                    : `টাকা গ্রহণের ${channel.nameBn} নম্বর`}
                </label>
                <input
                  type="tel"
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none font-mono-num text-sm text-white placeholder:text-zinc-500"
                />
              </div>

              {/* TrxID input for deposit */}
              {tab === 'deposit' && (
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    ট্রানজেকশন আইডি (TrxID) — ডেমোতে খালি রাখলেও হবে
                  </label>
                  <input
                    type="text"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="যেমন: 8N7A2K9P1X"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none font-mono-num text-sm uppercase text-white placeholder:text-zinc-500"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl font-bold text-base btn-gold-gloss text-[#141100] cursor-pointer transition-transform"
              >
                {tab === 'deposit'
                  ? `ডিপোজিট নিশ্চিত করুন ${appliedBonus > 0 ? `(৳${formatBDT(totalDepositCredit)})` : `(৳${formatBDT(parsedAmount)})`}`
                  : `${channel.nameBn}-এ ৳${formatBDT(parsedAmount)} উত্তোলন করুন`}
              </button>
            </form>
          )}

          {tab === 'history' && (
            <div className="space-y-2.5">
              {transactions.length === 0 ? (
                <div className="text-center py-10 text-zinc-400">
                  <History className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium">এখনো কোনো লেনদেন নেই</p>
                  <p className="text-xs mt-1">বিকাশ বা নগদ দিয়ে প্রথম ডিপোজিট করুন।</p>
                </div>
              ) : (
                transactions.map((tx) => {
                  const isPositive = tx.type !== 'withdraw';
                  return (
                    <div
                      key={tx.id}
                      className="rounded-xl bg-[#1a1f25] border border-white/10 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {tx.method === 'bkash' ? (
                          <BkashMark className="w-9 h-9 shrink-0" />
                        ) : tx.method === 'nagad' ? (
                          <NagadMark className="w-9 h-9 shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-[#ffd400]/20 text-[#ffe600] flex items-center justify-center shrink-0">
                            <Gift className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate">{tx.note}</p>
                          <p className="text-[11px] text-zinc-400 font-mono-num truncate">
                            {tx.trxId} · {new Date(tx.createdAt).toLocaleString('bn-BD', { dateStyle: 'short', timeStyle: 'short' })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`font-mono-num text-sm font-extrabold ${
                            isPositive ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isPositive ? '+' : '-'}৳{formatBDT(tx.amount)}
                        </p>
                        {tx.bonusAmount && tx.bonusAmount > 0 ? (
                          <p className="font-mono-num text-[11px] font-bold text-[#ffe600]">
                            +৳{formatBDT(tx.bonusAmount)} বোনাস
                          </p>
                        ) : (
                          <p className="text-[11px] text-zinc-400">
                            {tx.status === 'completed' ? 'সফল' : 'প্রক্রিয়াধীন'}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
