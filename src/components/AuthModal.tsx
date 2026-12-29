import React, { useState } from 'react';
import { Eye, EyeOff, Gift, Lock, Phone, UserPlus, X } from 'lucide-react';
import { BrandLogo } from './GameArtwork';
import { UserAccount } from '../types';
import { SIGNUP_BONUS_AMOUNT } from '../data/games';
import {
  addTransaction,
  generateTrxId,
  generateUid,
  getUsers,
  saveUsers,
  setActiveUserId,
  validateBdPhoneOrUsername,
} from '../utils/storage';

interface AuthModalProps {
  open: boolean;
  mode: 'login' | 'register';
  onClose: () => void;
  onModeChange: (mode: 'login' | 'register') => void;
  onAuthSuccess: (user: UserAccount, isNew?: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  mode,
  onClose,
  onModeChange,
  onAuthSuccess,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanId = identifier.trim();

    if (!validateBdPhoneOrUsername(cleanId)) {
      setError('সঠিক ১১ সংখ্যার মোবাইল নম্বর (01XXXXXXXXX) অথবা ৪-১৮ অক্ষরের ইউজারনেম দিন।');
      return;
    }

    if (password.length < 4) {
      setError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
      return;
    }

    const users = getUsers();

    if (mode === 'login') {
      const found = users.find(
        (u) => u.identifier.toLowerCase() === cleanId.toLowerCase()
      );
      if (!found) {
        setError('এই নম্বর বা ইউজারনেমে কোনো অ্যাকাউন্ট পাওয়া যায়নি। প্রথমে রেজিস্টার করুন।');
        return;
      }
      if (found.password !== password) {
        setError('পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।');
        return;
      }
      setActiveUserId(found.id);
      onAuthSuccess(found, false);
      return;
    }

    // Register mode
    if (password !== confirmPassword) {
      setError('পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড এক নয়।');
      return;
    }

    if (!agreeTerms) {
      setError('অ্যাকাউন্ট খুলতে বয়স ১৮+ এবং শর্তাবলীতে সম্মতি দিন।');
      return;
    }

    const exists = users.some(
      (u) => u.identifier.toLowerCase() === cleanId.toLowerCase()
    );
    if (exists) {
      setError('এই নম্বর/ইউজারনেম দিয়ে আগে থেকেই অ্যাকাউন্ট আছে। লগইন করুন।');
      return;
    }

    const uid = generateUid();
    const newUser: UserAccount = {
      id: `usr_${Date.now()}`,
      uid,
      identifier: cleanId,
      displayName: displayName.trim() || cleanId,
      password,
      mainBalance: 0,
      bonusBalance: SIGNUP_BONUS_AMOUNT,
      turnoverRequired: 0,
      turnoverCompleted: 0,
      firstDepositClaimed: false,
      totalDeposited: 0,
      totalWithdrawn: 0,
      totalWagered: 0,
      referralCode: `BET${uid.slice(-5)}`,
      referredBy: referralCode.trim() || undefined,
      invitedCount: 0,
      commissionBalance: 0,
      favoriteGameIds: ['aviator', 'super-ace'],
      vipLevel: 1,
      createdAt: new Date().toISOString(),
    };

    // If referred by an existing user in localStorage, reward inviter ৳300 demo bonus
    if (referralCode.trim()) {
      const inviterIdx = users.findIndex(
        (u) => u.referralCode.toLowerCase() === referralCode.trim().toLowerCase()
      );
      if (inviterIdx >= 0) {
        users[inviterIdx] = {
          ...users[inviterIdx],
          invitedCount: users[inviterIdx].invitedCount + 1,
          commissionBalance: users[inviterIdx].commissionBalance + 300,
        };
      }
    }

    saveUsers([newUser, ...users]);
    addTransaction({
      id: `tx_${Date.now()}`,
      userId: newUser.id,
      type: 'bonus',
      amount: SIGNUP_BONUS_AMOUNT,
      trxId: generateTrxId('SG'),
      status: 'completed',
      note: 'সাইন-আপ ভার্চুয়াল ডেমো বোনাস',
      createdAt: new Date().toISOString(),
    });
    setActiveUserId(newUser.id);
    onAuthSuccess(newUser, true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'লগইন' : 'রেজিস্টার'}
    >
      <div className="relative w-full max-w-[410px] rounded-2xl bg-gradient-to-b from-[#1a1d21] to-[#0e1012] border border-[#ffd400]/40 shadow-[0_18px_50px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Top gold bar accent */}
        <div className="h-1 w-full bg-gradient-to-r from-[#b87e00] via-[#fff066] to-[#b87e00]" />

        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <BrandLogo compact />
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ৳199 Virtual Sign-Up Bonus Notice */}
          {mode === 'register' && (
            <div className="mb-4 flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#ffd400]/18 to-amber-600/10 border border-[#ffd400]/45 px-3 py-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#ffd400] text-[#141100] flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#ffe600] leading-tight">
                  সাইন আপ করলেই ফ্রি ৳{SIGNUP_BONUS_AMOUNT} ডেমো বোনাস!
                </p>
                <p className="text-[11px] text-zinc-300 leading-tight mt-0.5">
                  খেলার জন্য ভার্চুয়াল ব্যালেন্স · কোনো আসল টাকা লাগবে না।
                </p>
              </div>
            </div>
          )}

          {/* Mode Tabs (Login / Register) */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10 mb-4">
            <button
              type="button"
              onClick={() => {
                setError('');
                onModeChange('login');
              }}
              className={`h-10 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'btn-silver-gloss text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              লগইন (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setError('');
                onModeChange('register');
              }}
              className={`h-10 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'btn-gold-gloss text-[#141100]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              রেজিস্টার (Register)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                মোবাইল নম্বর / ইউজারনেম
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#ffd400]" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="01XXXXXXXXX বা username"
                  autoComplete="username"
                  className="w-full h-11 pl-10 pr-3 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none text-sm text-white placeholder:text-zinc-500 transition-colors"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  নাম (ঐচ্ছিক)
                </label>
                <div className="relative">
                  <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="আপনার নাম লিখুন"
                    className="w-full h-11 pl-10 pr-3 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none text-sm text-white placeholder:text-zinc-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#ffd400]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="কমপক্ষে ৪ অক্ষর"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none text-sm text-white placeholder:text-zinc-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="পাসওয়ার্ড দেখুন"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    নিশ্চিত পাসওয়ার্ড
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="পুনরায় পাসওয়ার্ড দিন"
                      autoComplete="new-password"
                      className="w-full h-11 pl-10 pr-3 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none text-sm text-white placeholder:text-zinc-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    রেফারেল কোড (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    placeholder="যেমন: BET12345"
                    className="w-full h-10 px-3 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none text-sm text-white placeholder:text-zinc-500 transition-colors uppercase"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-zinc-300 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 accent-[#ffd400] w-4 h-4 rounded"
                  />
                  <span>আমি নিশ্চিত করছি যে আমার বয়স ১৮+ এবং এটি ভার্চুয়াল ডেমো বিনোদন অ্যাকাউন্ট।</span>
                </label>
              </>
            )}

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className={`w-full h-12 rounded-xl font-bold text-base transition-all cursor-pointer mt-2 ${
                mode === 'login' ? 'btn-silver-gloss text-white' : 'btn-gold-gloss text-[#141100]'
              }`}
            >
              {mode === 'login' ? 'লগইন করুন' : 'রেজিস্টার করুন ও বোনাস পান'}
            </button>
          </form>

          <p className="text-[11px] text-center text-zinc-500 mt-4">
            তথ্য আপনার ব্রাউজারে লোকাল স্টোরেজে সংরক্ষিত হয় (ডেমো অ্যাকাউন্ট)।
          </p>
        </div>
      </div>
    </div>
  );
};
