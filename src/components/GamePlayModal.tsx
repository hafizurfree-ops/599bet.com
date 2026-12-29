import React, { useEffect, useRef, useState } from 'react';
import { Plane, RotateCw, ShieldAlert, Trophy, X } from 'lucide-react';
import { GameItem, UserAccount } from '../types';
import { addBetRecord, formatBDT } from '../utils/storage';

interface GamePlayModalProps {
  game: GameItem | null;
  user: UserAccount;
  onClose: () => void;
  onUpdateUser: (updated: UserAccount) => void;
  onOpenDeposit: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

const SLOT_SYMBOLS = ['👑', '🃏', '💎', '7️⃣', '🔔', '⭐'];
const WHEEL_SEGMENTS = [
  { label: '0x', mult: 0, color: '#334155' },
  { label: '2x', mult: 2, color: '#16a34a' },
  { label: '0.5x', mult: 0.5, color: '#475569' },
  { label: '5x', mult: 5, color: '#eab308' },
  { label: '0x', mult: 0, color: '#1e293b' },
  { label: '1.5x', mult: 1.5, color: '#0284c7' },
  { label: '10x', mult: 10, color: '#dc2626' },
  { label: '2x', mult: 2, color: '#9333ea' },
];

export const GamePlayModal: React.FC<GamePlayModalProps> = ({
  game,
  user,
  onClose,
  onUpdateUser,
  onOpenDeposit,
  onToast,
}) => {
  const [betAmount, setBetAmount] = useState<number>(20);
  const [resultMsg, setResultMsg] = useState<string>('');
  const [resultWin, setResultWin] = useState<boolean>(false);

  // Aviator state
  const [aviatorPhase, setAviatorPhase] = useState<'idle' | 'flying' | 'crashed' | 'cashed'>('idle');
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [recentCrashes, setRecentCrashes] = useState<number[]>([1.84, 3.42, 1.15, 7.21, 2.08]);
  const timerRef = useRef<number | null>(null);
  const crashPointRef = useRef<number>(2.0);
  const activeBetRef = useRef<number>(0);

  // Slots state
  const [reels, setReels] = useState<string[]>(['👑', '7️⃣', '👑']);
  const [spinning, setSpinning] = useState(false);

  // Cards (Hi-Lo / Baccarat) state
  const [baseCard, setBaseCard] = useState(7);
  const [drawnCard, setDrawnCard] = useState<number | null>(null);

  // Wheel state
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);

  useEffect(() => {
    if (game) {
      setBetAmount(Math.max(game.minBet, 20));
      setResultMsg('');
      setAviatorPhase('idle');
      setMultiplier(1.0);
      setDrawnCard(null);
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [game]);

  if (!game) return null;

  const totalBalance = user.mainBalance + user.bonusBalance;

  const applyDebit = (amount: number): UserAccount | null => {
    if (amount < game.minBet) {
      onToast('error', `সর্বনিম্ন বাজি ৳${game.minBet}।`);
      return null;
    }
    if (amount > totalBalance) {
      onToast('error', 'পর্যাপ্ত ব্যালেন্স নেই। বিকাশ বা নগদ দিয়ে ডিপোজিট করুন।');
      return null;
    }
    let nextMain = user.mainBalance;
    let nextBonus = user.bonusBalance;
    if (nextMain >= amount) {
      nextMain -= amount;
    } else {
      const rem = amount - nextMain;
      nextMain = 0;
      nextBonus = Math.max(0, nextBonus - rem);
    }
    const updated: UserAccount = {
      ...user,
      mainBalance: Number(nextMain.toFixed(2)),
      bonusBalance: Number(nextBonus.toFixed(2)),
      totalWagered: user.totalWagered + amount,
      turnoverCompleted: user.turnoverCompleted + amount,
    };
    onUpdateUser(updated);
    return updated;
  };

  const applyWinAndLog = (
    baseUser: UserAccount,
    bet: number,
    win: number,
    mult: number
  ) => {
    const updated: UserAccount = {
      ...baseUser,
      mainBalance: Number((baseUser.mainBalance + win).toFixed(2)),
    };
    onUpdateUser(updated);
    addBetRecord({
      id: `bet_${Date.now()}`,
      userId: user.id,
      gameId: game.id,
      gameTitle: game.title,
      betAmount: bet,
      winAmount: Number(win.toFixed(2)),
      multiplier: Number(mult.toFixed(2)),
      createdAt: new Date().toISOString(),
    });
  };

  // --- AVIATOR LOGIC ---
  const startAviator = () => {
    if (aviatorPhase === 'flying') return;
    const debitedUser = applyDebit(betAmount);
    if (!debitedUser) return;

    activeBetRef.current = betAmount;
    const roll = Math.random();
    // Weighted fair-feeling demo crash multiplier
    const crashPoint =
      roll < 0.22
        ? 1.05 + Math.random() * 0.45
        : roll < 0.7
        ? 1.5 + Math.random() * 2.5
        : 4.0 + Math.random() * 9.0;
    crashPointRef.current = Number(crashPoint.toFixed(2));
    setMultiplier(1.0);
    setResultMsg('');
    setAviatorPhase('flying');

    const startTime = Date.now();
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      const elapsedSec = (Date.now() - startTime) / 1000;
      const nextMult = Number(Math.pow(1.0 + elapsedSec * 0.34, 1.55).toFixed(2));
      if (nextMult >= crashPointRef.current) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setMultiplier(crashPointRef.current);
        setAviatorPhase('crashed');
        setRecentCrashes((prev) => [crashPointRef.current, ...prev].slice(0, 6));
        setResultWin(false);
        setResultMsg(`${crashPointRef.current.toFixed(2)}x এ ক্র্যাশ হয়েছে!`);
        addBetRecord({
          id: `bet_${Date.now()}`,
          userId: user.id,
          gameId: game.id,
          gameTitle: game.title,
          betAmount: activeBetRef.current,
          winAmount: 0,
          multiplier: 0,
          createdAt: new Date().toISOString(),
        });
      } else {
        setMultiplier(nextMult);
      }
    }, 60);
  };

  const cashOutAviator = () => {
    if (aviatorPhase !== 'flying') return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    const win = Number((activeBetRef.current * multiplier).toFixed(2));
    setAviatorPhase('cashed');
    setRecentCrashes((prev) => [multiplier, ...prev].slice(0, 6));
    setResultWin(true);
    setResultMsg(`দারুণ! ${multiplier.toFixed(2)}x এ ৳${formatBDT(win)} জিতেছেন!`);
    applyWinAndLog(user, activeBetRef.current, win, multiplier);
    onToast('success', `ক্যাশআউট সফল! +৳${formatBDT(win)}`);
  };

  // --- SLOTS LOGIC ---
  const spinSlots = () => {
    if (spinning) return;
    const debitedUser = applyDebit(betAmount);
    if (!debitedUser) return;

    setSpinning(true);
    setResultMsg('');
    window.setTimeout(() => {
      const r1 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
      const r2 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
      const r3 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
      setReels([r1, r2, r3]);
      setSpinning(false);

      let mult = 0;
      if (r1 === r2 && r2 === r3) {
        mult = r1 === '👑' ? 10 : r1 === '7️⃣' ? 8 : 5;
      } else if (r1 === r2 || r2 === r3 || r1 === r3) {
        mult = 1.6;
      }

      const win = Number((betAmount * mult).toFixed(2));
      if (win > 0) {
        setResultWin(true);
        setResultMsg(`অভিনন্দন! ${mult}x জিতেছেন: +৳${formatBDT(win)}`);
        applyWinAndLog(debitedUser, betAmount, win, mult);
      } else {
        setResultWin(false);
        setResultMsg('ম্যাচ হয়নি! আবার স্পিন করুন।');
        addBetRecord({
          id: `bet_${Date.now()}`,
          userId: user.id,
          gameId: game.id,
          gameTitle: game.title,
          betAmount,
          winAmount: 0,
          multiplier: 0,
          createdAt: new Date().toISOString(),
        });
      }
    }, 520);
  };

  // --- CARDS HI-LO LOGIC ---
  const playCardGuess = (guess: 'high' | 'low' | 'equal') => {
    const debitedUser = applyDebit(betAmount);
    if (!debitedUser) return;

    const next = Math.floor(Math.random() * 13) + 1;
    setDrawnCard(next);
    const won =
      (guess === 'high' && next > baseCard) ||
      (guess === 'low' && next < baseCard) ||
      (guess === 'equal' && next === baseCard);
    const mult = won ? (guess === 'equal' ? 8 : 1.9) : 0;
    const win = Number((betAmount * mult).toFixed(2));

    if (won) {
      setResultWin(true);
      setResultMsg(`সঠিক অনুমান! কার্ড ${next} — জিতলেন ৳${formatBDT(win)}`);
      applyWinAndLog(debitedUser, betAmount, win, mult);
    } else {
      setResultWin(false);
      setResultMsg(`ভুল! নতুন কার্ড ছিল ${next}। আবার চেষ্টা করুন।`);
      addBetRecord({
        id: `bet_${Date.now()}`,
        userId: user.id,
        gameId: game.id,
        gameTitle: game.title,
        betAmount,
        winAmount: 0,
        multiplier: 0,
        createdAt: new Date().toISOString(),
      });
    }
    window.setTimeout(() => {
      setBaseCard(next);
    }, 900);
  };

  // --- WHEEL LOGIC ---
  const spinWheel = () => {
    if (wheelSpinning) return;
    const debitedUser = applyDebit(betAmount);
    if (!debitedUser) return;

    setWheelSpinning(true);
    setResultMsg('');
    const segIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const segAngle = 360 / WHEEL_SEGMENTS.length;
    const target = wheelAngle + 1440 + (360 - segIdx * segAngle - segAngle / 2);
    setWheelAngle(target);

    window.setTimeout(() => {
      setWheelSpinning(false);
      const seg = WHEEL_SEGMENTS[segIdx];
      const win = Number((betAmount * seg.mult).toFixed(2));
      if (win > 0) {
        setResultWin(true);
        setResultMsg(`${seg.label} হিট করেছে! জিতলেন ৳${formatBDT(win)}`);
        applyWinAndLog(debitedUser, betAmount, win, seg.mult);
      } else {
        setResultWin(false);
        setResultMsg('0x — পরের স্পিনে চেষ্টা করুন!');
        addBetRecord({
          id: `bet_${Date.now()}`,
          userId: user.id,
          gameId: game.id,
          gameTitle: game.title,
          betAmount,
          winAmount: 0,
          multiplier: 0,
          createdAt: new Date().toISOString(),
        });
      }
    }, 1800);
  };

  const cardLabel = (n: number) =>
    n === 1 ? 'A' : n === 11 ? 'J' : n === 12 ? 'Q' : n === 13 ? 'K' : String(n);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
    >
      <div className="w-full max-w-[460px] rounded-2xl bg-[#121519] border border-[#ffd400]/45 shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#191d23] border-b border-white/10">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#ffe600] truncate">{game.title}</h2>
            <p className="text-[11px] text-zinc-400">
              {game.provider} · ব্যালেন্স:{' '}
              <span className="font-mono-num text-white font-bold">
                ৳{formatBDT(totalBalance)}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDeposit();
              }}
              className="btn-gold-gloss h-8 px-3 rounded-lg text-xs font-bold cursor-pointer"
            >
              + জমা
            </button>
            <button
              type="button"
              onClick={() => {
                if (timerRef.current) window.clearInterval(timerRef.current);
                onClose();
              }}
              aria-label="বন্ধ করুন"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Game Arena */}
        <div className="p-4 space-y-4">
          {game.mode === 'aviator' && (
            <div className="space-y-3">
              {/* Recent multipliers */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {recentCrashes.map((c, idx) => (
                  <span
                    key={idx}
                    className={`font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      c >= 2 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {c.toFixed(2)}x
                  </span>
                ))}
              </div>
              {/* Sky display */}
              <div className="relative h-48 rounded-2xl bg-gradient-to-tr from-[#26090f] via-[#13151a] to-[#1e1b2e] border border-rose-500/35 overflow-hidden flex flex-col items-center justify-center">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #f43f5e 1px, transparent 1px), linear-gradient(to bottom, #f43f5e 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
                <div
                  className={`relative z-10 flex flex-col items-center transition-transform ${
                    aviatorPhase === 'flying' ? 'scale-105' : ''
                  }`}
                >
                  <Plane
                    className={`w-12 h-12 mb-1 transition-all duration-150 ${
                      aviatorPhase === 'crashed'
                        ? 'text-zinc-500 rotate-45 translate-y-2'
                        : 'text-[#ff1e42] -rotate-12 drop-shadow-[0_0_12px_rgba(255,30,66,0.9)]'
                    }`}
                  />
                  <span
                    className={`font-condensed font-extrabold text-6xl tracking-tight font-mono-num ${
                      aviatorPhase === 'crashed'
                        ? 'text-rose-400'
                        : aviatorPhase === 'cashed'
                        ? 'text-emerald-400'
                        : 'text-white'
                    }`}
                  >
                    {multiplier.toFixed(2)}x
                  </span>
                  <span className="text-xs text-zinc-300 mt-1">
                    {aviatorPhase === 'idle' && 'বাজি ধরে ফ্লাইট শুরু করুন'}
                    {aviatorPhase === 'flying' && 'ক্র্যাশ হওয়ার আগেই ক্যাশআউট করুন!'}
                    {aviatorPhase === 'crashed' && 'ফ্লাইট উড়ে গেছে!'}
                    {aviatorPhase === 'cashed' && 'সফলভাবে ক্যাশআউট হয়েছে'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {game.mode === 'slots' && (
            <div className="rounded-2xl bg-gradient-to-b from-[#2b1f09] to-[#110e07] border border-[#ffd400]/45 p-5">
              <div className="grid grid-cols-3 gap-3">
                {reels.map((sym, i) => (
                  <div
                    key={`${i}-${sym}-${spinning ? 's' : 'i'}`}
                    className={`h-24 rounded-xl bg-gradient-to-b from-[#fffbeb] via-[#fef3c7] to-[#fde68a] border-2 border-[#b45309] flex items-center justify-center text-4xl shadow-inner ${
                      spinning ? 'animate-pulse blur-[1px]' : 'animate-reel-stop'
                    }`}
                  >
                    {sym}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-center text-amber-200/80 mt-3">
                ২টি মিললে ১.৬x · ৩টি মিললে ৫x–১০x জ্যাকপট!
              </p>
            </div>
          )}

          {game.mode === 'cards' && (
            <div className="rounded-2xl bg-gradient-to-b from-[#1e1b4b] to-[#0f172a] border border-purple-400/35 p-5">
              <div className="flex items-center justify-center gap-6">
                <div className="text-center">
                  <p className="text-[11px] text-zinc-400 mb-1">বর্তমান কার্ড</p>
                  <div className="w-20 h-28 rounded-xl bg-white text-slate-900 flex items-center justify-center text-3xl font-extrabold shadow-lg border-2 border-[#ffd400]">
                    {cardLabel(baseCard)}♠
                  </div>
                </div>
                <span className="text-[#ffe600] font-extrabold text-xl">VS</span>
                <div className="text-center">
                  <p className="text-[11px] text-zinc-400 mb-1">পরের কার্ড</p>
                  <div className="w-20 h-28 rounded-xl bg-gradient-to-br from-purple-700 to-indigo-900 text-[#ffe600] flex items-center justify-center text-3xl font-extrabold shadow-lg border-2 border-white/40">
                    {drawnCard !== null ? `${cardLabel(drawnCard)}♥` : '?'}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => playCardGuess('low')}
                  className="h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  ছোট (1.9x)
                </button>
                <button
                  type="button"
                  onClick={() => playCardGuess('equal')}
                  className="h-11 rounded-xl btn-gold-gloss text-[#141100] text-xs font-bold cursor-pointer"
                >
                  সমান (8x)
                </button>
                <button
                  type="button"
                  onClick={() => playCardGuess('high')}
                  className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  বড় (1.9x)
                </button>
              </div>
            </div>
          )}

          {game.mode === 'wheel' && (
            <div className="rounded-2xl bg-gradient-to-b from-[#172554] to-[#0b0d0e] border border-sky-400/30 p-4 flex flex-col items-center">
              <div className="relative w-48 h-48">
                {/* Pointer */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[16px] border-t-[#ffd400]" />
                <div
                  className="w-full h-full rounded-full border-4 border-[#ffd400] overflow-hidden shadow-[0_0_24px_rgba(255,212,0,0.3)]"
                  style={{
                    transform: `rotate(${wheelAngle}deg)`,
                    transition: 'transform 1.75s cubic-bezier(0.16, 1, 0.3, 1)',
                    background: `conic-gradient(${WHEEL_SEGMENTS.map(
                      (s, i) => `${s.color} ${i * 45}deg ${(i + 1) * 45}deg`
                    ).join(', ')})`,
                  }}
                >
                  <div className="relative w-full h-full">
                    {WHEEL_SEGMENTS.map((s, i) => (
                      <span
                        key={i}
                        className="absolute left-1/2 top-1/2 text-[11px] font-extrabold text-white drop-shadow"
                        style={{
                          transform: `translate(-50%, -50%) rotate(${i * 45 + 22.5}deg) translateY(-64px)`,
                        }}
                      >
                        {s.label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-[#ffd400] border-2 border-white flex items-center justify-center text-[#141100] font-extrabold text-xs">
                  SPIN
                </div>
              </div>
            </div>
          )}

          {/* Result message */}
          {resultMsg && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-center gap-1.5 ${
                resultWin
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-rose-500/15 text-rose-200 border border-rose-500/35'
              }`}
            >
              {resultWin ? <Trophy className="w-4 h-4 shrink-0" /> : <ShieldAlert className="w-4 h-4 shrink-0" />}
              <span>{resultMsg}</span>
            </div>
          )}

          {/* Bet selector */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-400 shrink-0">বাজির পরিমাণ:</span>
            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {[10, 20, 50, 100, 250, 500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  disabled={aviatorPhase === 'flying' || spinning || wheelSpinning}
                  onClick={() => setBetAmount(amt)}
                  className={`h-8 px-2.5 rounded-lg font-mono-num text-xs font-bold cursor-pointer disabled:opacity-50 ${
                    betAmount === amt
                      ? 'bg-[#ffd400] text-[#141100]'
                      : 'bg-[#1f242b] text-zinc-200 hover:bg-[#2a313a]'
                  }`}
                >
                  ৳{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Play Action */}
          {game.mode === 'aviator' && (
            <button
              type="button"
              onClick={aviatorPhase === 'flying' ? cashOutAviator : startAviator}
              className={`w-full h-12 rounded-xl text-base font-extrabold cursor-pointer transition-transform active:scale-[0.98] ${
                aviatorPhase === 'flying'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-[#052e16] shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                  : 'btn-gold-gloss text-[#141100]'
              }`}
            >
              {aviatorPhase === 'flying'
                ? `ক্যাশআউট করুন (৳${formatBDT(activeBetRef.current * multiplier)})`
                : `বাজি ধরুন ও উড়ান (৳${betAmount})`}
            </button>
          )}

          {game.mode === 'slots' && (
            <button
              type="button"
              disabled={spinning}
              onClick={spinSlots}
              className="w-full h-12 rounded-xl btn-gold-gloss text-[#141100] text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RotateCw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
              <span>{spinning ? 'ঘুরছে...' : `স্পিন করুন (৳${betAmount})`}</span>
            </button>
          )}

          {game.mode === 'wheel' && (
            <button
              type="button"
              disabled={wheelSpinning}
              onClick={spinWheel}
              className="w-full h-12 rounded-xl btn-gold-gloss text-[#141100] text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RotateCw className={`w-5 h-5 ${wheelSpinning ? 'animate-spin' : ''}`} />
              <span>{wheelSpinning ? 'চাকা ঘুরছে...' : `ঘোরান (৳${betAmount})`}</span>
            </button>
          )}

          <p className="text-[11px] text-center text-zinc-500">
            ডেমো বিনোদন গেম · বাজির অর্থ আপনার টার্নওভার পূরণে সহায়তা করে।
          </p>
        </div>
      </div>
    </div>
  );
};
