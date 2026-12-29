import React from 'react';

export interface SlotSymbol {
  id: string;
  label: string;
  isWild?: boolean;
  isGoldenCard?: boolean;
  payout: number;
  color: string;
  variant?: 'gold-wild' | 'green-wild' | 'ace' | 'king' | 'queen' | 'jack' | 'spade' | 'heart' | 'diamond' | 'club';
}

interface SuperAceCardProps {
  symbol: SlotSymbol;
  isCardTheme: boolean;
  isHit: boolean;
  spinning: boolean;
}

const CardSvgArt: React.FC<{ variant: NonNullable<SlotSymbol['variant']> }> = ({ variant }) => {
  switch (variant) {
    case 'ace':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <text x="5" y="15" fontSize="14" fontWeight="900" fill="#111827" fontFamily="serif">
            A
          </text>
          <path
            d="M30 14 C22 25 10 34 10 44 C10 52 16 56 23 56 C26 56 28 54 29 52 L24 64 L36 64 L31 52 C32 54 34 56 37 56 C44 56 50 52 50 44 C50 34 38 25 30 14 Z"
            fill="#111827"
            stroke="#f59e0b"
            strokeWidth="2.5"
          />
          <ellipse cx="30" cy="40" rx="14" ry="8" fill="#09090b" stroke="#fbbf24" strokeWidth="1.3" />
          <text
            x="30"
            y="43.5"
            fontSize="9.5"
            fontWeight="900"
            textAnchor="middle"
            fill="#fde047"
            fontFamily="sans-serif"
            letterSpacing="0.8"
          >
            ACE
          </text>
        </svg>
      );
    case 'king':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <text x="5" y="15" fontSize="13" fontWeight="900" fill="#111827" fontFamily="serif">
            K
          </text>
          {/* Crown */}
          <path
            d="M17 24 L20 12 L27 19 L33 10 L39 19 L46 12 L48 24 Z"
            fill="#f59e0b"
            stroke="#92400e"
            strokeWidth="1.4"
          />
          {/* Face */}
          <rect x="20" y="24" width="26" height="24" rx="5" fill="#fde6c4" stroke="#78350f" strokeWidth="1.2" />
          {/* Eyes */}
          <circle cx="28" cy="33" r="2" fill="#1e293b" />
          <circle cx="38" cy="33" r="2" fill="#1e293b" />
          {/* Beard & Mustache */}
          <path
            d="M20 40 Q33 48 46 40 L45 50 Q33 56 21 50 Z"
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth="1"
          />
          <path d="M25 40 Q33 36 41 40" stroke="#78350f" strokeWidth="1.8" fill="none" />
          {/* Royal Robe */}
          <path d="M10 68 L18 49 L48 49 L55 68 Z" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.3" />
          <path d="M26 49 L33 68 L40 49 Z" fill="#dc2626" />
          <rect x="29" y="54" width="8" height="10" fill="#fbbf24" rx="1" />
        </svg>
      );
    case 'queen':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <text x="4" y="15" fontSize="13" fontWeight="900" fill="#111827" fontFamily="serif">
            Q
          </text>
          {/* Red Hood / Crown */}
          <path d="M16 48 L18 18 L48 18 L50 48 Z" fill="#991b1b" />
          <path d="M20 20 L23 12 L29 17 L34 11 L39 17 L44 12 L46 20 Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.2" />
          {/* Hair */}
          <path d="M20 22 L46 22 L46 44 L20 44 Z" fill="#f1f5f9" />
          {/* Face */}
          <rect x="23" y="23" width="21" height="23" rx="6" fill="#fde6c4" stroke="#9f1239" strokeWidth="1" />
          <circle cx="30" cy="32" r="1.9" fill="#1e293b" />
          <circle cx="38" cy="32" r="1.9" fill="#1e293b" />
          <path d="M30 40 Q34 42 37 40" stroke="#dc2626" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          {/* Gown */}
          <path d="M11 68 L20 47 L47 47 L55 68 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.3" />
          <path d="M24 47 L33 60 L42 47 Z" fill="#fef3c7" />
        </svg>
      );
    case 'jack':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <text x="5" y="15" fontSize="13" fontWeight="900" fill="#111827" fontFamily="serif">
            J
          </text>
          {/* Blue royal cap */}
          <path d="M18 24 Q34 11 49 23 L48 29 L17 29 Z" fill="#1e3a8a" stroke="#1e293b" strokeWidth="1.2" />
          <rect x="18" y="24" width="30" height="4" fill="#fbbf24" />
          {/* Hair curls */}
          <path d="M40 28 C48 31 50 40 46 48 L39 48 Z" fill="#fde68a" stroke="#a16207" strokeWidth="0.9" />
          {/* Profile Face */}
          <path d="M22 28 L41 28 L41 48 L22 48 L18 40 L22 36 Z" fill="#fde6c4" stroke="#78350f" strokeWidth="1.1" />
          <circle cx="28" cy="35" r="1.8" fill="#1e293b" />
          <path d="M21 43 Q25 45 28 43" stroke="#92400e" strokeWidth="1.4" fill="none" />
          {/* Tunic */}
          <path d="M12 68 L20 49 L47 49 L55 68 Z" fill="#334155" stroke="#0f172a" strokeWidth="1.2" />
          <path d="M25 49 L33 68 L41 49 Z" fill="#f8fafc" />
          <path d="M30 49 L36 49 L33 61 Z" fill="#b91c1c" />
        </svg>
      );
    case 'gold-wild':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <defs>
            <linearGradient id="gwBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="56" height="68" rx="6" fill="url(#gwBg)" stroke="#92400e" strokeWidth="2" />
          <path d="M10 38 L14 14 L25 27 L30 9 L35 27 L46 14 L50 38 Z" fill="#dc2626" stroke="#fde047" strokeWidth="2" />
          <circle cx="14" cy="13" r="3" fill="#fde047" />
          <circle cx="30" cy="9" r="3.5" fill="#fde047" />
          <circle cx="46" cy="13" r="3" fill="#fde047" />
          <rect x="7" y="42" width="46" height="19" rx="5" fill="#7f1d1d" stroke="#fde047" strokeWidth="1.8" />
          <text x="30" y="55.5" fontSize="12" fontWeight="900" textAnchor="middle" fill="#fef08a" letterSpacing="1">
            WILD
          </text>
        </svg>
      );
    case 'green-wild':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <defs>
            <linearGradient id="grwBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="56" height="68" rx="6" fill="url(#grwBg)" stroke="#14532d" strokeWidth="2" />
          <path d="M11 38 Q12 12 24 26 L30 10 L36 26 Q48 12 49 38 Z" fill="#2563eb" stroke="#fde047" strokeWidth="2" />
          <circle cx="13" cy="18" r="3" fill="#fde047" />
          <circle cx="30" cy="10" r="3.5" fill="#fde047" />
          <circle cx="47" cy="18" r="3" fill="#fde047" />
          <rect x="7" y="42" width="46" height="19" rx="5" fill="#14532d" stroke="#fde047" strokeWidth="1.8" />
          <text x="30" y="55.5" fontSize="12" fontWeight="900" textAnchor="middle" fill="#fef08a" letterSpacing="1">
            WILD
          </text>
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <path
            d="M30 56 C10 42 8 24 19 19 C25 16 28 21 30 25 C32 21 35 16 41 19 C52 24 50 42 30 56 Z"
            fill="#dc2626"
            stroke="#991b1b"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <polygon points="30,13 48,36 30,59 12,36" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
        </svg>
      );
    case 'club':
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <circle cx="30" cy="24" r="10" fill="#111827" />
          <circle cx="20" cy="37" r="10" fill="#111827" />
          <circle cx="40" cy="37" r="10" fill="#111827" />
          <path d="M27 38 L33 38 L37 59 L23 59 Z" fill="#111827" />
        </svg>
      );
    case 'spade':
    default:
      return (
        <svg viewBox="0 0 60 72" className="w-full h-full">
          <path
            d="M30 14 C22 25 12 34 12 43 C12 50 18 54 24 54 C26 54 28 52 29 50 L25 60 L35 60 L31 50 C32 52 34 54 36 54 C42 54 48 50 48 43 C48 34 38 25 30 14 Z"
            fill="#111827"
          />
        </svg>
      );
  }
};

export const SuperAceCard: React.FC<SuperAceCardProps> = ({
  symbol,
  isCardTheme,
  isHit,
  spinning,
}) => {
  if (isCardTheme && symbol.variant) {
    const isGoldFrame = symbol.isGoldenCard && !symbol.isWild;
    return (
      <div
        className={`relative h-[66px] sm:h-[74px] rounded-md overflow-hidden select-none transition-transform ${
          symbol.isWild
            ? 'bg-amber-100 border-2 border-[#fde047] shadow-[0_0_12px_rgba(253,224,71,0.75)]'
            : isGoldFrame
            ? 'bg-gradient-to-b from-[#fef3c7] via-[#fde68a] to-[#f59e0b] border-2 border-[#d97706] shadow-[0_0_8px_rgba(245,158,11,0.55)]'
            : 'bg-gradient-to-b from-white via-[#f8fafc] to-[#e2e8f0] border border-slate-300'
        } ${
          isHit
            ? 'ring-2 ring-[#ffe600] border-[#ffe600] scale-105 z-10 shadow-[0_0_18px_rgba(255,212,0,0.95)]'
            : ''
        } ${spinning ? 'opacity-60 scale-95' : 'animate-reel-stop'}`}
      >
        <div className="w-full h-full p-[2px]">
          <CardSvgArt variant={symbol.variant} />
        </div>
        {isGoldFrame && (
          <span className="absolute bottom-0 inset-x-0 bg-amber-600/90 text-[7px] font-black text-yellow-100 text-center leading-tight tracking-wider">
            GOLD
          </span>
        )}
      </div>
    );
  }

  // Non-card vibrant slot tiles (Sugar Teddy, Wild Bounty, Super Elements, etc.)
  return (
    <div
      className={`relative h-[66px] sm:h-[74px] rounded-lg bg-gradient-to-b ${symbol.color} border-2 flex flex-col items-center justify-center font-extrabold text-2xl text-slate-900 select-none transition-transform ${
        isHit
          ? 'border-[#ffe600] ring-2 ring-[#ffe600] scale-105 z-10 shadow-[0_0_16px_rgba(255,212,0,0.95)]'
          : symbol.isWild
          ? 'border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
          : 'border-amber-950/50'
      } ${spinning ? 'opacity-60 animate-pulse' : 'animate-reel-stop'}`}
    >
      <span className="leading-none drop-shadow-sm">{symbol.label}</span>
      {symbol.isWild && (
        <span className="text-[7px] font-black tracking-wider bg-[#b91c1c] text-[#fef08a] px-1 rounded-sm mt-0.5 leading-tight">
          WILD
        </span>
      )}
    </div>
  );
};
