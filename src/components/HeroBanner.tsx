import React, { useEffect, useState } from 'react';
import { Gift, ShieldCheck, Users } from 'lucide-react';
import { BkashMark, NagadMark } from './GameArtwork';

interface HeroBannerProps {
  onOpenDepositWithBonus: () => void;
  onOpenAgent: () => void;
  onOpenPromo: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onOpenDepositWithBonus,
  onOpenAgent,
  onOpenPromo,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const totalSlides = 3;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full">
      <div className="relative overflow-hidden rounded-2xl border border-[#ffd400]/30 shadow-[0_6px_24px_rgba(0,0,0,0.55)] h-[152px] sm:h-[188px] lg:h-[210px]">
        <div
          className="flex h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {/* Slide 1: 3-Benefit Friend Invite (matches screenshot directly) */}
          <button
            type="button"
            onClick={onOpenAgent}
            className="relative w-full shrink-0 h-full text-left overflow-hidden bg-gradient-to-br from-[#2a1d08] via-[#1b1206] to-[#0d0903] px-4 sm:px-8 flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_50%,rgba(255,212,0,0.28),transparent_55%)]" />
            <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-[#ffd400]/10 blur-2xl" />
            {/* Gold Handshake Visual */}
            <div className="relative z-10 flex items-center shrink-0">
              <svg viewBox="0 0 110 88" className="w-24 h-20 sm:w-36 sm:h-28 drop-shadow-[0_4px_14px_rgba(255,212,0,0.4)]" fill="none">
                <rect x="4" y="18" width="16" height="44" rx="8" fill="url(#cuffG)" transform="rotate(-14 4 18)" />
                <rect x="86" y="16" width="16" height="44" rx="8" fill="url(#cuffG)" transform="rotate(14 86 16)" />
                <defs>
                  <linearGradient id="cuffG" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fff380" />
                    <stop offset="55%" stopColor="#ffd400" />
                    <stop offset="100%" stopColor="#b07700" />
                  </linearGradient>
                </defs>
                <path
                  d="M22 36 L44 24 C51 20 59 22 65 28 L83 44 C87 48 85 55 80 58 L62 70 C56 74 47 73 41 67 L22 49 C18 45 18 39 22 36 Z"
                  fill="#fcd3b0"
                  stroke="#9a5228"
                  strokeWidth="1.6"
                />
                <path d="M40 42 L56 58 M48 36 L64 52 M56 32 L71 47" stroke="#c27a4f" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            {/* Right Benefit Rows */}
            <div className="relative z-10 flex-1 flex flex-col justify-center min-w-0">
              <p className="text-[#ffe45e] font-bold text-sm sm:text-xl leading-tight mb-1.5 sm:mb-2.5 truncate">
                ৩টি সুবিধা পেতে বন্ধুদের আমন্ত্রণ
              </p>
              <div className="flex flex-col gap-1 sm:gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xs sm:text-sm font-extrabold text-[#ffe600] border border-[#ffd400]/70 bg-black/60 rounded-full px-2.5 py-0.5 shrink-0">
                    ৳300
                  </span>
                  <span className="text-xs sm:text-base font-semibold text-white truncate">প্রতিটি আমন্ত্রণে</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xs sm:text-sm font-extrabold text-[#ffe600] border border-[#ffd400]/70 bg-black/60 rounded-full px-2.5 py-0.5 shrink-0">
                    0.5%
                  </span>
                  <span className="text-xs sm:text-base font-semibold text-white truncate">প্রতিটি জমায়েতের</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xs sm:text-sm font-extrabold text-[#ffe600] border border-[#ffd400]/70 bg-black/60 rounded-full px-2.5 py-0.5 shrink-0">
                    1%
                  </span>
                  <span className="text-xs sm:text-base font-semibold text-white truncate">প্রতিটি বাজিতে</span>
                </div>
              </div>
            </div>
          </button>

          {/* Slide 2: 100% First Deposit Bonus */}
          <button
            type="button"
            onClick={onOpenDepositWithBonus}
            className="relative w-full shrink-0 h-full text-left overflow-hidden bg-gradient-to-br from-[#3b0764] via-[#1c1028] to-[#0b0d0e] px-5 sm:px-8 flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_40%,rgba(255,212,0,0.32),transparent_55%)]" />
            <div className="relative z-10 flex flex-col justify-center min-w-0 max-w-md">
              <div className="flex items-center gap-1.5 text-[#ffe600] text-xs font-bold mb-1">
                <Gift className="w-4 h-4 shrink-0" />
                <span>স্বাগতম অফার · সীমিত সময়</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-extrabold text-white leading-tight">
                প্রথম জমার উপরে <span className="text-gold-gradient">১০০% বোনাস!</span>
              </h2>
              <p className="text-xs sm:text-sm text-zinc-200 mt-1">
                বিকাশ বা নগদে ৳২০০ থেকে ৳১০,০০০ পর্যন্ত জমা দিয়ে দ্বিগুণ ব্যালেন্স পান।
              </p>
              <span className="mt-2.5 inline-flex self-start btn-gold-gloss text-xs font-bold px-4 py-1.5 rounded-full">
                এখনই ডিপোজিট করুন
              </span>
            </div>
            <div className="relative z-10 hidden sm:flex flex-col items-center justify-center w-28 h-28 rounded-full border-2 border-[#ffd400]/70 bg-gradient-to-b from-[#ffd400]/25 to-black/60 shadow-[0_0_28px_rgba(255,212,0,0.3)] shrink-0">
              <span className="font-condensed font-extrabold text-4xl text-[#ffe600] leading-none">100%</span>
              <span className="text-[11px] font-bold text-white mt-0.5">বোনাস</span>
            </div>
          </button>

          {/* Slide 3: Instant Nagad & bKash */}
          <button
            type="button"
            onClick={onOpenPromo}
            className="relative w-full shrink-0 h-full text-left overflow-hidden bg-gradient-to-br from-[#2d0a1e] via-[#1c130e] to-[#0b0d0e] px-5 sm:px-8 flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_50%,rgba(226,19,110,0.32),transparent_50%),radial-gradient(circle_at_80%_50%,rgba(246,130,31,0.32),transparent_50%)]" />
            <div className="relative z-10 min-w-0">
              <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold mb-1">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>২৪/৭ নিরাপদ ও দ্রুত লেনদেন</span>
              </div>
              <h2 className="text-lg sm:text-3xl font-extrabold text-white leading-tight">
                বিকাশ ও নগদে <span className="text-[#ffe600]">ডিপোজিট ও উত্তোলন</span>
              </h2>
              <p className="text-xs sm:text-sm text-zinc-200 mt-1">
                মাত্র কয়েক সেকেন্ডেই ডেমো ডিপোজিট করুন এবং যেকোনো সময় উত্তোলন অনুরোধ পাঠান।
              </p>
            </div>
            <div className="relative z-10 flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="flex flex-col items-center gap-1 bg-black/50 p-2 rounded-xl border border-[#E2136E]/60">
                <BkashMark className="w-9 h-9 sm:w-11 sm:h-11" />
                <span className="text-[11px] font-bold text-white">বিকাশ</span>
              </div>
              <div className="flex flex-col items-center gap-1 bg-black/50 p-2 rounded-xl border border-[#F6821F]/60">
                <NagadMark className="w-9 h-9 sm:w-11 sm:h-11" />
                <span className="text-[11px] font-bold text-white">নগদ</span>
              </div>
            </div>
          </button>
        </div>

        {/* Pagination Dots */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
          {Array.from({ length: totalSlides }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`স্লাইড ${idx + 1}`}
              onClick={() => setActiveSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                activeSlide === idx
                  ? 'w-5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]'
                  : 'w-2 bg-white/45 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Desktop quick highlight bar directly under banner */}
      <div className="hidden lg:grid grid-cols-3 gap-3 mt-3">
        <button
          type="button"
          onClick={onOpenDepositWithBonus}
          className="flex items-center gap-3 bg-[#15181c] hover:bg-[#1c2026] border border-[#2c3138] rounded-xl px-4 py-2.5 text-left transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-[#ffd400]/15 flex items-center justify-center text-[#ffd400] shrink-0">
            <Gift className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">১০০% প্রথম জমা বোনাস</p>
            <p className="text-xs text-zinc-400 truncate">সর্বোচ্চ ৳১০,০০০ পর্যন্ত বোনাস</p>
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenPromo}
          className="flex items-center gap-3 bg-[#15181c] hover:bg-[#1c2026] border border-[#2c3138] rounded-xl px-4 py-2.5 text-left transition-colors cursor-pointer"
        >
          <div className="flex -space-x-1.5 shrink-0">
            <BkashMark className="w-7 h-7 ring-1 ring-black" />
            <NagadMark className="w-7 h-7 ring-1 ring-black" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">বিকাশ ও নগদ পেমেন্ট</p>
            <p className="text-xs text-zinc-400 truncate">তাৎক্ষণিক ডেমো ডিপোজিট ও উত্তোলন</p>
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenAgent}
          className="flex items-center gap-3 bg-[#15181c] hover:bg-[#1c2026] border border-[#2c3138] rounded-xl px-4 py-2.5 text-left transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">বন্ধু আমন্ত্রণে ৳৩০০ আয়</p>
            <p className="text-xs text-zinc-400 truncate">০.৫% জমা · ১% বাজি কমিশন</p>
          </div>
        </button>
      </div>
    </div>
  );
};
