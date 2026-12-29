import React from 'react';
import { CategoryId, GameItem } from '../types';

export const BrandLogo: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div className="flex items-center gap-1 sm:gap-1.5 select-none shrink-0">
    {/* Crowned Lion Emblem */}
    <svg
      viewBox="0 0 48 48"
      className={compact ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-7 h-7 sm:w-9 sm:h-9'}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lionGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff485" />
          <stop offset="55%" stopColor="#ffd400" />
          <stop offset="100%" stopColor="#b87e00" />
        </linearGradient>
      </defs>
      {/* Crown */}
      <path d="M13 13 L16 6 L24 11 L32 6 L35 13 Z" fill="url(#lionGold)" stroke="#3b2600" strokeWidth="1" />
      <circle cx="16" cy="5" r="1.6" fill="#fff59d" />
      <circle cx="24" cy="4" r="1.8" fill="#fff59d" />
      <circle cx="32" cy="5" r="1.6" fill="#fff59d" />
      {/* Lion Mane */}
      <path
        d="M11 19c-4 1-6 5-4 9-1 4 1 8 5 9 2 4 6 6 12 6s10-2 12-6c4-1 6-5 5-9 2-4 0-8-4-9-1-4-4-6-8-6H19c-4 0-7 2-8 6Z"
        fill="url(#lionGold)"
        stroke="#271900"
        strokeWidth="1.2"
      />
      {/* Lion Face */}
      <path
        d="M17 19c0-2 3-3 7-3s7 1 7 3l2 7c0 6-4 10-9 10s-9-4-9-10l2-7Z"
        fill="#f8fafc"
        stroke="#422a00"
        strokeWidth="1"
      />
      <circle cx="20.5" cy="24" r="1.6" fill="#1f1400" />
      <circle cx="27.5" cy="24" r="1.6" fill="#1f1400" />
      <path d="M22 27.5 L26 27.5 L24 30 Z" fill="#b45309" />
      <path d="M21 31.5 Q24 34 27 31.5" stroke="#1f1400" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      <path d="M16 25l-4-1M16 28l-5 1M32 25l4-1M32 28l5 1" stroke="#b87e00" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
    <span className={`font-display font-extrabold tracking-tight leading-none ${compact ? 'text-lg sm:text-xl' : 'text-[20px] sm:text-[26px]'}`}>
      <span className="text-[#ffe600] drop-shadow-[0_1px_8px_rgba(255,212,0,0.45)]">599</span>
      <span className="text-white">bet</span>
      <span className={`text-white font-bold ${compact ? 'text-xs sm:text-sm' : 'text-[14px] sm:text-[19px]'}`}>.com</span>
    </span>
  </div>
);

export const BkashMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="#E2136E" />
    <path d="M19 8 L10 18 L21 20 Z" fill="#ffffff" />
    <path d="M19 8 L28 19 L21 20 Z" fill="#ffd6e8" />
    <path d="M21 20 L14 31 L29 22 Z" fill="#ffffff" />
    <path d="M28 19 L33 17 L29 22 Z" fill="#ffb8d9" />
  </svg>
);

export const NagadMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="#F6821F" />
    <circle cx="20" cy="21" r="10.5" stroke="#ffffff" strokeWidth="2.8" fill="#ea580c" />
    <path d="M13 15 C16 9, 25 8, 28 14 C24 12, 18 13, 13 15 Z" fill="#fff7ed" />
    <path d="M20 15.5 L20 26.5 M15.5 21 L24.5 21" stroke="#fff7ed" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const QuickIcon: React.FC<{ id: 'hot' | 'services' | 'cashback' | 'agent' | 'reward' }> = ({ id }) => {
  switch (id) {
    case 'hot':
      return (
        <svg viewBox="0 0 44 44" className="w-8 h-8 drop-shadow-[0_2px_6px_rgba(239,68,68,0.5)]" fill="none">
          <defs>
            <radialGradient id="heartRuby" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#ff9b9b" />
              <stop offset="38%" stopColor="#ef1d26" />
              <stop offset="100%" stopColor="#7a060b" />
            </radialGradient>
            <linearGradient id="heartGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff07a" />
              <stop offset="100%" stopColor="#c48a00" />
            </linearGradient>
          </defs>
          <path
            d="M22 37 C22 37 7 27.5 7 16.5 C7 11.2 11.2 7.5 16 7.5 C18.9 7.5 21.1 9 22 10.9 C22.9 9 25.1 7.5 28 7.5 C32.8 7.5 37 11.2 37 16.5 C37 27.5 22 37 22 37 Z"
            fill="url(#heartRuby)"
            stroke="url(#heartGold)"
            strokeWidth="2.2"
          />
          <ellipse cx="14.5" cy="14.5" rx="3" ry="1.8" transform="rotate(-35 14.5 14.5)" fill="rgba(255,255,255,0.55)" />
        </svg>
      );
    case 'services':
      return (
        <svg viewBox="0 0 44 44" className="w-8 h-8 drop-shadow-[0_2px_6px_rgba(251,146,60,0.4)]" fill="none">
          <path d="M11 22 C11 13.5 16 9 22 9 C28 9 33 13.5 33 22" stroke="#9ca3af" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="7" y="19" width="5" height="9" rx="2.5" fill="#e5e7eb" />
          <rect x="32" y="19" width="5" height="9" rx="2.5" fill="#e5e7eb" />
          <circle cx="22" cy="23" r="10.5" fill="#fed7aa" />
          <circle cx="18.2" cy="22" r="1.4" fill="#1f2937" />
          <circle cx="25.8" cy="22" r="1.4" fill="#1f2937" />
          <path d="M19 27 Q22 29.2 25 27" stroke="#9a3412" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M33 26 C33 32 28 34 23 34" stroke="#9ca3af" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="22" cy="34" r="2.2" fill="#ffd400" />
        </svg>
      );
    case 'cashback':
      return (
        <svg viewBox="0 0 44 44" className="w-8 h-8 drop-shadow-[0_2px_8px_rgba(255,212,0,0.45)]" fill="none">
          <ellipse cx="17" cy="31" rx="8" ry="3.5" fill="#c98d00" />
          <ellipse cx="17" cy="27" rx="8" ry="3.5" fill="#ffd400" />
          <ellipse cx="17" cy="23" rx="8" ry="3.5" fill="#e5a900" />
          <ellipse cx="17" cy="19" rx="8" ry="3.5" fill="#ffdf33" />
          <ellipse cx="17" cy="15" rx="8" ry="3.5" fill="#fff07a" />
          <circle cx="27" cy="28" r="9.5" fill="#ffd400" stroke="#9c6a00" strokeWidth="1.6" />
          <text x="27" y="32.5" textAnchor="middle" fill="#422006" fontSize="13" fontWeight="800" fontFamily="Hind Siliguri, sans-serif">
            ৳
          </text>
        </svg>
      );
    case 'agent':
      return (
        <svg viewBox="0 0 44 44" className="w-8 h-8 drop-shadow-[0_2px_6px_rgba(250,204,21,0.35)]" fill="none">
          <path d="M5 17 L13 13 L18 24 L9 28 Z" fill="#ffd400" />
          <path d="M39 17 L31 13 L26 24 L35 28 Z" fill="#d99a00" />
          <path
            d="M14 21 L20 17 C22 15.8 24.5 16.5 26.5 18 L31 22 C32.5 23.5 32 25.5 30.5 26.5 L24 31 C22 32.2 19.5 32 18 30.5 L12.5 25 C11.5 23.8 12.2 22 14 21 Z"
            fill="#fdba74"
            stroke="#7c2d12"
            strokeWidth="1.2"
          />
          <path d="M18 22 L23 27 M21 20 L26 25 M24 18.5 L28.5 23" stroke="#9a3412" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'reward':
      return (
        <svg viewBox="0 0 44 44" className="w-8 h-8 drop-shadow-[0_2px_8px_rgba(255,212,0,0.45)]" fill="none">
          <defs>
            <linearGradient id="cupGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff48c" />
              <stop offset="55%" stopColor="#ffd400" />
              <stop offset="100%" stopColor="#b87800" />
            </linearGradient>
          </defs>
          <path d="M12 13 C8 13 7 18 11 21 C12 21.8 13.5 22 14.5 22" stroke="url(#cupGold)" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M32 13 C36 13 37 18 33 21 C32 21.8 30.5 22 29.5 22" stroke="url(#cupGold)" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M13 10 H31 V19 C31 24.5 27 28 22 28 C17 28 13 24.5 13 19 V10 Z" fill="url(#cupGold)" stroke="#784f00" strokeWidth="1.2" />
          <rect x="20" y="28" width="4" height="5" fill="#d99a00" />
          <rect x="14" y="33" width="16" height="4" rx="1.5" fill="url(#cupGold)" />
          <path d="M22 14 l1.3 2.8 3 .4 -2.2 2.1 .5 3 -2.6-1.4 -2.6 1.4 .5-3 -2.2-2.1 3-.4 Z" fill="#fffbeb" />
        </svg>
      );
  }
};

export const CategoryIcon: React.FC<{ id: CategoryId; active?: boolean }> = ({ id, active }) => {
  const glow = active ? 'drop-shadow-[0_0_8px_rgba(255,212,0,0.65)] scale-110' : 'opacity-90';
  switch (id) {
    case 'hot':
      return (
        <svg viewBox="0 0 36 36" className={`w-8 h-8 transition-transform ${glow}`} fill="none">
          <defs>
            <linearGradient id="flameGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <path
            d="M19 4 C20 9 25 11 26 17 C27 15 28 14 28 13 C30 16 30 20 28 24 C26 29 22 32 18 32 C12 32 8 27 8 21 C8 15 13 12 14 8 C15 10 16 11 16 11 C17 8 18 6 19 4 Z"
            fill="url(#flameGrad)"
          />
          <path
            d="M18 16 C20 19 22 21 22 24.5 C22 27.5 20 29 18 29 C15.5 29 14 27 14 24.5 C14 21.5 16.5 19.5 18 16 Z"
            fill="#fef08a"
          />
        </svg>
      );
    case 'slots':
      return (
        <svg viewBox="0 0 36 36" className={`w-8 h-8 transition-transform ${glow}`} fill="none">
          <rect x="6" y="10" width="22" height="18" rx="4" fill="#d97706" stroke="#fde047" strokeWidth="1.5" />
          <rect x="9" y="13" width="5" height="9" rx="1" fill="#fffbeb" />
          <rect x="14.5" y="13" width="5" height="9" rx="1" fill="#fffbeb" />
          <rect x="20" y="13" width="5" height="9" rx="1" fill="#fffbeb" />
          <text x="11.5" y="20" textAnchor="middle" fill="#dc2626" fontSize="6.5" fontWeight="900">7</text>
          <text x="17" y="20" textAnchor="middle" fill="#dc2626" fontSize="6.5" fontWeight="900">7</text>
          <text x="22.5" y="20" textAnchor="middle" fill="#dc2626" fontSize="6.5" fontWeight="900">7</text>
          <path d="M13 10 L15 6 L18 8.5 L21 6 L23 10 Z" fill="#ffd400" />
          <path d="M28 19 H31 V12" stroke="#e5e7eb" strokeWidth="2" strokeLinecap="round" />
          <circle cx="31" cy="11" r="2.2" fill="#ef4444" />
          <rect x="8" y="28" width="18" height="3" rx="1.5" fill="#92400e" />
        </svg>
      );
    case 'live':
      return (
        <svg viewBox="0 0 36 36" className={`w-8 h-8 transition-transform ${glow}`} fill="none">
          <ellipse cx="18" cy="27" rx="13" ry="5" fill="#78350f" stroke="#ffd400" strokeWidth="1.2" />
          <rect x="9" y="11" width="10" height="14" rx="2" transform="rotate(-14 9 11)" fill="#f8fafc" stroke="#cbd5e1" />
          <rect x="17" y="10" width="10" height="14" rx="2" transform="rotate(10 17 10)" fill="#fffbeb" stroke="#fcd34d" />
          <path d="M12.5 16 l1.8 2.5 -1.8 2.5 -1.8-2.5 Z" fill="#dc2626" />
          <circle cx="22" cy="18" r="2" fill="#18181b" />
          <circle cx="11" cy="26" r="2.6" fill="#dc2626" stroke="#fff" strokeWidth="0.9" />
          <circle cx="24" cy="27" r="2.6" fill="#16a34a" stroke="#fff" strokeWidth="0.9" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 36 36" className={`w-8 h-8 transition-transform ${glow}`} fill="none">
          <path d="M8 18 C11 10 21 9 27 16 L32 12 L30 22 L32 25 L26 22 C21 28 11 26 8 18 Z" fill="#818cf8" stroke="#e0e7ff" strokeWidth="1" />
          <path d="M14 13 L17 9 L20 13 Z" fill="#fb7185" />
          <circle cx="14" cy="16.5" r="2.2" fill="#ffffff" />
          <circle cx="13.6" cy="16.5" r="1.1" fill="#0f172a" />
          <path d="M11 20 Q15 22 18 20" stroke="#e0e7ff" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="24" cy="11" r="2" fill="#fde047" />
          <circle cx="29" cy="8" r="1.4" fill="#fde047" />
        </svg>
      );
    case 'poker':
      return (
        <svg viewBox="0 0 36 36" className={`w-8 h-8 transition-transform ${glow}`} fill="none">
          <defs>
            <radialGradient id="clubGlow" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#e879f9" />
              <stop offset="55%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#4c1d95" />
            </radialGradient>
          </defs>
          <circle cx="18" cy="11" r="6" fill="url(#clubGlow)" />
          <circle cx="12" cy="19" r="6" fill="url(#clubGlow)" />
          <circle cx="24" cy="19" r="6" fill="url(#clubGlow)" />
          <path d="M16 21 L20 21 L22 30 H14 Z" fill="url(#clubGlow)" />
        </svg>
      );
    case 'sports':
      return (
        <svg viewBox="0 0 36 36" className={`w-8 h-8 transition-transform ${glow}`} fill="none">
          <circle cx="18" cy="18" r="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <path d="M18 12 L23 15.5 L21 21.5 H15 L13 15.5 Z" fill="#1e293b" />
          <path d="M18 12 V6 M23 15.5 L29 13 M21 21.5 L25 27 M15 21.5 L11 27 M13 15.5 L7 13" stroke="#6d28d9" strokeWidth="1.5" />
          <path d="M12 7 L18 6 L24 7" stroke="#9333ea" strokeWidth="2" opacity="0.55" />
        </svg>
      );
    case 'favorites':
      return (
        <svg viewBox="0 0 36 36" className={`w-8 h-8 transition-transform ${glow}`} fill="none">
          <path
            d="M18 30 C18 30 6 22 6 13.5 C6 9.5 9.5 6.5 13 6.5 C15.5 6.5 17.2 8 18 9.8 C18.8 8 20.5 6.5 23 6.5 C26.5 6.5 30 9.5 30 13.5 C30 22 18 30 18 30 Z"
            fill={active ? '#ffd400' : '#4b5563'}
            stroke="#fde047"
            strokeWidth="1.5"
          />
        </svg>
      );
  }
};

export const GameArtwork: React.FC<{ game: GameItem }> = ({ game }) => {
  switch (game.id) {
    case 'aviator':
      return (
        <div className="relative w-full h-full bg-gradient-to-br from-[#2d0a12] via-[#1b191c] to-[#0f0f10] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,rgba(225,29,72,0.55),transparent_58%)]" />
          {/* Radar grid */}
          <svg viewBox="0 0 160 160" className="absolute inset-0 w-full h-full">
            <defs>
              <linearGradient id="planePath" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(225,29,72,0.1)" />
                <stop offset="100%" stopColor="rgba(244,63,94,0.85)" />
              </linearGradient>
            </defs>
            <g opacity="0.2" stroke="#f43f5e" strokeWidth="0.6">
              <line x1="0" y1="40" x2="160" y2="40" />
              <line x1="0" y1="80" x2="160" y2="80" />
              <line x1="0" y1="120" x2="160" y2="120" />
              <line x1="40" y1="0" x2="40" y2="160" />
              <line x1="80" y1="0" x2="80" y2="160" />
              <line x1="120" y1="0" x2="120" y2="160" />
            </g>
            {/* Trajectory */}
            <path d="M12 118 Q68 102 122 38 L122 118 Z" fill="url(#planePath)" opacity="0.45" />
            <path d="M12 118 Q68 102 122 38" stroke="#fb7185" strokeWidth="3" fill="none" />
            {/* Sleek Red Plane */}
            <g transform="translate(86, 40) rotate(-18)">
              <path d="M-24 8 L10 0 L28 -8 L34 -4 L18 4 L30 14 L22 16 L8 7 L-10 13 L-6 20 L-12 21 L-18 14 L-26 12 Z" fill="#e11d48" stroke="#fecdd3" strokeWidth="1" />
              <path d="M31 -6 L38 -8" stroke="#fda4af" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          </svg>
          <div className="absolute inset-x-0 bottom-2 flex flex-col items-center">
            <span className="font-condensed italic font-extrabold text-[20px] sm:text-[26px] leading-none tracking-tight text-[#ff1e42] drop-shadow-[0_2px_10px_rgba(255,30,66,0.9)] whitespace-nowrap">
              Aviator
            </span>
          </div>
          <div className="absolute inset-0 rounded-xl border border-rose-500/40 pointer-events-none" />
        </div>
      );

    case 'super-ace':
      return (
        <div className="relative w-full h-full bg-gradient-to-br from-[#22c55e] via-[#15803d] to-[#052e16] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(254,240,138,0.85),rgba(34,197,94,0.25)_55%,transparent_80%)]" />
          <svg viewBox="0 0 160 160" className="absolute inset-0 w-full h-full">
            {/* Rays */}
            <g opacity="0.28" stroke="#fef08a" strokeWidth="6">
              <line x1="80" y1="68" x2="20" y2="10" />
              <line x1="80" y1="68" x2="140" y2="10" />
              <line x1="80" y1="68" x2="80" y2="0" />
              <line x1="80" y1="68" x2="0" y2="80" />
              <line x1="80" y1="68" x2="160" y2="80" />
            </g>
            {/* Cards behind */}
            <rect x="26" y="42" width="42" height="58" rx="6" transform="rotate(-18 26 42)" fill="#fffbeb" stroke="#facc15" strokeWidth="2" />
            <rect x="92" y="34" width="42" height="58" rx="6" transform="rotate(14 92 34)" fill="#fffbeb" stroke="#facc15" strokeWidth="2" />
            {/* Crown */}
            <path d="M36 86 L26 44 L56 62 L80 24 L104 62 L134 44 L124 86 Z" fill="#dc2626" stroke="#fde047" strokeWidth="4" strokeLinejoin="round" />
            <circle cx="26" cy="40" r="6" fill="#fef08a" />
            <circle cx="80" cy="20" r="8" fill="#fef08a" />
            <circle cx="134" cy="40" r="6" fill="#fef08a" />
            <circle cx="80" cy="68" r="9" fill="#fde047" stroke="#b45309" strokeWidth="2" />
            {/* Coins */}
            <ellipse cx="32" cy="128" rx="13" ry="6" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
            <ellipse cx="52" cy="134" rx="13" ry="6" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
            <ellipse cx="122" cy="130" rx="14" ry="6" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
          </svg>
          <div className="absolute inset-x-0 bottom-4 sm:bottom-4 flex flex-col items-center px-1">
            <span className="font-condensed font-extrabold text-[15px] sm:text-[20px] leading-none text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] tracking-wide whitespace-nowrap">
              Super <span className="text-[#fde047]">Ace</span>
            </span>
          </div>
          <span className="absolute bottom-1 right-1 bg-[#dc2626] text-white text-[8px] font-extrabold px-1 py-0.5 rounded-sm tracking-wider leading-none">
            JILI
          </span>
        </div>
      );

    case 'sugar-teddy':
      return (
        <div className="relative w-full h-full bg-gradient-to-b from-[#38bdf8] via-[#0284c7] to-[#7c3aed] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(186,230,253,0.9),transparent_62%)]" />
          <svg viewBox="0 0 160 160" className="absolute inset-0 w-full h-full">
            {/* Candy coins */}
            <circle cx="26" cy="36" r="10" fill="#fde047" stroke="#b45309" strokeWidth="2" />
            <circle cx="136" cy="48" r="11" fill="#fde047" stroke="#b45309" strokeWidth="2" />
            <circle cx="132" cy="108" r="9" fill="#f472b6" stroke="#fff" strokeWidth="2" />
            <circle cx="24" cy="96" r="9" fill="#4ade80" stroke="#fff" strokeWidth="2" />
            {/* Gummy Bear */}
            <circle cx="52" cy="36" r="15" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="3" />
            <circle cx="108" cy="36" r="15" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="3" />
            <circle cx="52" cy="36" r="7" fill="#38bdf8" />
            <circle cx="108" cy="36" r="7" fill="#38bdf8" />
            <ellipse cx="80" cy="68" rx="38" ry="34" fill="#0284c7" stroke="#bae6fd" strokeWidth="3" />
            <ellipse cx="80" cy="76" rx="18" ry="13" fill="#7dd3fc" />
            <ellipse cx="64" cy="58" rx="6" ry="7" fill="#0f172a" />
            <ellipse cx="96" cy="58" rx="6" ry="7" fill="#0f172a" />
            <circle cx="62" cy="55" r="2.2" fill="#fff" />
            <circle cx="94" cy="55" r="2.2" fill="#fff" />
            <ellipse cx="80" cy="71" rx="6" ry="4" fill="#0c4a6e" />
            <path d="M72 80 Q80 86 88 80" stroke="#0c4a6e" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <ellipse cx="62" cy="44" rx="10" ry="4" transform="rotate(-24 62 44)" fill="rgba(255,255,255,0.5)" />
          </svg>
          <div className="absolute inset-x-0 bottom-1.5 flex flex-col items-center leading-none px-1">
            <span className="font-display font-extrabold text-[11px] sm:text-[14px] text-[#4ade80] drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)] tracking-tight whitespace-nowrap">
              Suga<span className="text-[#fde047]">R</span> <span className="text-[#f472b6]">Teddy</span>
            </span>
            <span className="font-condensed font-extrabold text-[13px] sm:text-[17px] text-[#fde047] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
              ×1000
            </span>
          </div>
        </div>
      );

    case 'wild-bounty':
      return (
        <div className="relative w-full h-full bg-gradient-to-b from-[#d97706] via-[#78350f] to-[#1c1008] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(253,224,71,0.55),transparent_60%)]" />
          <svg viewBox="0 0 160 160" className="absolute inset-0 w-full h-full">
            {/* Desert Sun */}
            <circle cx="80" cy="54" r="46" fill="#f59e0b" opacity="0.45" />
            {/* Western Sheriff Badge Silhouette + Cowboy Hat */}
            <path d="M22 68 Q80 42 138 68 Q106 78 80 78 Q54 78 22 68 Z" fill="#451a03" stroke="#facc15" strokeWidth="2.5" />
            <path d="M50 62 Q58 26 80 30 Q102 26 110 62 Z" fill="#713f12" stroke="#fde047" strokeWidth="2" />
            <rect x="52" y="54" width="56" height="8" fill="#dc2626" />
            <circle cx="80" cy="58" r="6" fill="#fde047" />
            {/* Crossed golden pistols / star */}
            <path d="M80 76 L88 94 L108 94 L92 106 L98 124 L80 112 L62 124 L68 106 L52 94 L72 94 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
          </svg>
          <div className="absolute inset-x-0 bottom-1.5 flex flex-col items-center leading-tight px-1">
            <span className="font-condensed font-extrabold text-[11px] sm:text-[14px] text-[#fef08a] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] tracking-wide whitespace-nowrap">
              WILD BOUNTY
            </span>
            <span className="font-condensed font-extrabold text-[10px] sm:text-[13px] text-[#fb923c] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] tracking-wider -mt-0.5 whitespace-nowrap">
              SHOWDOWN
            </span>
          </div>
        </div>
      );

    case 'super-ace-deluxe':
      return (
        <div className="relative w-full h-full bg-gradient-to-br from-[#22c55e] via-[#047857] to-[#14532d] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.6),transparent_62%)]" />
          <svg viewBox="0 0 160 160" className="absolute inset-0 w-full h-full">
            {/* Deluxe Crown */}
            <path d="M32 90 L22 38 L58 60 L80 18 L102 60 L138 38 L128 90 Z" fill="#b91c1c" stroke="#fff59d" strokeWidth="4.5" strokeLinejoin="round" />
            <circle cx="80" cy="18" r="9" fill="#fde047" />
            <circle cx="22" cy="36" r="6" fill="#fde047" />
            <circle cx="138" cy="36" r="6" fill="#fde047" />
            <path d="M80 48 L92 66 L80 82 L68 66 Z" fill="#fef08a" stroke="#991b1b" strokeWidth="2" />
            <rect x="30" y="90" width="100" height="12" rx="4" fill="#facc15" stroke="#713f12" strokeWidth="2" />
          </svg>
          <div className="absolute inset-x-0 bottom-1.5 flex flex-col items-center leading-none px-1">
            <span className="font-condensed font-extrabold text-[14px] sm:text-[19px] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] whitespace-nowrap">
              Super <span className="text-[#fde047]">Ace</span>
            </span>
            <span className="font-display font-extrabold text-[8px] sm:text-[9px] tracking-[0.18em] bg-[#b91c1c] text-[#fef08a] px-1.5 py-0.5 rounded-sm mt-0.5 border border-[#fde047]/60 leading-none">
              DELUXE
            </span>
          </div>
        </div>
      );

    case 'super-elements':
      return (
        <div className="relative w-full h-full bg-gradient-to-b from-[#f59e0b] via-[#c2410c] to-[#431407] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(254,240,138,0.85),transparent_58%)]" />
          <svg viewBox="0 0 160 160" className="absolute inset-0 w-full h-full">
            {/* Golden energy aura */}
            <circle cx="80" cy="70" r="46" stroke="#fde047" strokeWidth="3" strokeDasharray="8 6" fill="none" opacity="0.65" />
            {/* Flame hair spikes */}
            <path d="M40 76 L32 42 L58 52 L80 20 L102 52 L128 42 L120 76 Z" fill="#facc15" stroke="#7c2d12" strokeWidth="2.5" />
            {/* Elemental orbs */}
            <circle cx="34" cy="96" r="14" fill="#ef4444" stroke="#fef08a" strokeWidth="2.5" />
            <circle cx="126" cy="96" r="14" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2.5" />
            <circle cx="80" cy="76" r="24" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <path d="M68 74 L76 76 M92 74 L84 76" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
            <path d="M72 86 Q80 92 88 86" stroke="#9a3412" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </svg>
          <span className="absolute top-1 left-1.5 font-condensed font-extrabold text-[10px] text-[#fef08a] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
            2000×
          </span>
          <div className="absolute inset-x-0 bottom-1.5 flex flex-col items-center px-1">
            <span className="font-condensed font-extrabold text-[12px] sm:text-[16px] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] tracking-tight whitespace-nowrap">
              Super <span className="text-[#fde047]">Elements</span>
            </span>
          </div>
        </div>
      );

    default:
      return (
        <div
          className="relative w-full h-full overflow-hidden flex flex-col items-center justify-center p-2"
          style={{
            background: `linear-gradient(145deg, ${game.accentFrom} 0%, ${game.accentTo} 100%)`,
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.22),transparent_62%)]" />
          <div className="relative z-10 w-12 h-12 rounded-2xl bg-black/30 border border-yellow-300/40 flex items-center justify-center mb-1.5 shadow-lg">
            {game.mode === 'aviator' && (
              <svg viewBox="0 0 36 36" className="w-8 h-8" fill="none">
                <path d="M6 25 Q18 22 29 9" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M24 8 L31 8 L29 15" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            {game.mode === 'slots' && (
              <span className="font-condensed font-extrabold text-2xl text-[#fde047]">777</span>
            )}
            {game.mode === 'cards' && (
              <span className="font-display font-extrabold text-2xl text-white">A♠</span>
            )}
            {game.mode === 'wheel' && (
              <svg viewBox="0 0 36 36" className="w-8 h-8" fill="none">
                <circle cx="18" cy="18" r="13" stroke="#fde047" strokeWidth="2.5" />
                <line x1="18" y1="5" x2="18" y2="31" stroke="#fde047" strokeWidth="1.5" />
                <line x1="5" y1="18" x2="31" y2="18" stroke="#fde047" strokeWidth="1.5" />
                <circle cx="18" cy="18" r="4" fill="#fff" />
              </svg>
            )}
          </div>
          <span className="relative z-10 font-condensed font-extrabold text-center text-[15px] leading-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            {game.title}
          </span>
          <span className="absolute bottom-1 right-1 bg-black/55 text-[#fde047] text-[9px] font-bold px-1.5 py-0.5 rounded-sm tracking-wider">
            {game.provider}
          </span>
          <span className="absolute top-1.5 left-1.5 text-[10px] font-extrabold text-white/90 drop-shadow">
            {game.maxMultiplier}
          </span>
        </div>
      );
  }
};
