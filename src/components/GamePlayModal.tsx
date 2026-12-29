import React, { useEffect, useRef, useState } from 'react';
import {
  Minus,
  Plus,
  RotateCw,
  ShieldAlert,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { BET_TIERS } from '../data/games';
import { GameItem, UserAccount } from '../types';
import { addBetRecord, formatBDT } from '../utils/storage';
import {
  playClickSound,
  playCrashSound,
  playSpinSound,
  playWinSound,
} from '../utils/sound';

interface GamePlayModalProps {
  game: GameItem | null;
  user: UserAccount;
  onClose: () => void;
  onUpdateUser: (updated: UserAccount) => void;
  onOpenDeposit: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

interface SlotSymbol {
  id: string;
  label: string;
  isWild?: boolean;
  payout: number; // base payout for 3+ match across grid
  color: string;
}

const SLOT_THEMES: Record<string, SlotSymbol[]> = {
  'super-ace': [
    { id: 'wild', label: '👑', isWild: true, payout: 5, color: 'from-amber-200 to-yellow-500' },
    { id: 'ace', label: 'A', payout: 3.2, color: 'from-rose-100 to-rose-300' },
    { id: 'king', label: 'K', payout: 2.5, color: 'from-sky-100 to-sky-300' },
    { id: 'queen', label: 'Q', payout: 2.0, color: 'from-emerald-100 to-emerald-300' },
    { id: 'jack', label: 'J', payout: 1.5, color: 'from-purple-100 to-purple-300' },
    { id: 'spade', label: '♠', payout: 1.2, color: 'from-slate-100 to-slate-300' },
    { id: 'heart', label: '♥', payout: 1.2, color: 'from-red-100 to-red-300' },
  ],
  'sugar-teddy': [
    { id: 'wild', label: '🧸', isWild: true, payout: 6, color: 'from-sky-200 to-blue-400' },
    { id: 'bomb', label: '💣', payout: 4, color: 'from-yellow-200 to-amber-500' },
    { id: 'lolli', label: '🍭', payout: 2.8, color: 'from-pink-100 to-pink-300' },
    { id: 'cup', label: '🧁', payout: 2.2, color: 'from-purple-100 to-fuchsia-300' },
    { id: 'candy', label: '🍬', payout: 1.6, color: 'from-emerald-100 to-teal-300' },
    { id: 'heart', label: '💖', payout: 1.3, color: 'from-rose-100 to-rose-300' },
  ],
  'wild-bounty': [
    { id: 'wild', label: '👑', isWild: true, payout: 6, color: 'from-yellow-200 to-amber-500' },
    { id: 'hat', label: '🤠', payout: 3.5, color: 'from-amber-100 to-orange-300' },
    { id: 'star', label: '⭐', payout: 2.6, color: 'from-yellow-100 to-yellow-300' },
    { id: 'bag', label: '💰', payout: 2.0, color: 'from-emerald-100 to-emerald-300' },
    { id: 'ace', label: 'A', payout: 1.5, color: 'from-rose-100 to-rose-300' },
    { id: 'king', label: 'K', payout: 1.2, color: 'from-stone-100 to-stone-300' },
  ],
  'super-elements': [
    { id: 'wild', label: '👑', isWild: true, payout: 6, color: 'from-yellow-200 to-orange-400' },
    { id: 'fire', label: '🔥', payout: 3.2, color: 'from-orange-100 to-red-300' },
    { id: 'water', label: '💧', payout: 2.5, color: 'from-sky-100 to-cyan-300' },
    { id: 'bolt', label: '⚡', payout: 2.0, color: 'from-yellow-100 to-amber-300' },
    { id: 'gem', label: '💎', payout: 1.6, color: 'from-indigo-100 to-purple-300' },
    { id: 'orb', label: '🔮', payout: 1.3, color: 'from-fuchsia-100 to-pink-300' },
  ],
  default: [
    { id: 'wild', label: '👑', isWild: true, payout: 5.5, color: 'from-yellow-200 to-amber-400' },
    { id: 'seven', label: '7️⃣', payout: 3.5, color: 'from-rose-100 to-red-300' },
    { id: 'gem', label: '💎', payout: 2.6, color: 'from-sky-100 to-cyan-300' },
    { id: 'bell', label: '🔔', payout: 1.8, color: 'from-amber-100 to-yellow-300' },
    { id: 'clover', label: '🍀', payout: 1.4, color: 'from-emerald-100 to-green-300' },
    { id: 'star', label: '⭐', payout: 1.2, color: 'from-purple-100 to-violet-300' },
  ],
};

function getThemeSymbols(gameId: string): SlotSymbol[] {
  if (gameId === 'super-ace' || gameId === 'super-ace-deluxe') return SLOT_THEMES['super-ace'];
  if (gameId === 'sugar-teddy') return SLOT_THEMES['sugar-teddy'];
  if (gameId === 'wild-bounty') return SLOT_THEMES['wild-bounty'];
  if (gameId === 'super-elements') return SLOT_THEMES['super-elements'];
  return SLOT_THEMES.default;
}

function buildRandomGrid(symbols: SlotSymbol[]): SlotSymbol[] {
  return Array.from({ length: 15 }, () => {
    const roll = Math.random();
    if (roll < 0.11) return symbols[0]; // Wild
    const idx = 1 + Math.floor(Math.random() * (symbols.length - 1));
    return symbols[idx];
  });
}

const WHEEL_SEGMENTS = [
  { label: '0x', mult: 0, color: '#334155' },
  { label: '2x', mult: 2, color: '#16a34a' },
  { label: '0.5x', mult: 0.5, color: '#475569' },
  { label: '5x', mult: 5, color: '#eab308' },
  { label: '0x', mult: 0, color: '#1e293b' },
  { label: '1.5x', mult: 1.5, color: '#0284c7' },
  { label: '10x', mult: 10, color: '#dc2626' },
  { label: '20x', mult: 20, color: '#9333ea' },
];

const COMBO_LEVELS = [1, 2, 3, 5];

function roundMoney(n: number): number {
  return Number((Number.isFinite(n) ? n : 0).toFixed(2));
}

export const GamePlayModal: React.FC<GamePlayModalProps> = ({
  game,
  user,
  onClose,
  onUpdateUser,
  onOpenDeposit,
  onToast,
}) => {
  const [betAmount, setBetAmount] = useState<number>(1);
  const [betInput, setBetInput] = useState<string>('1');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [resultMsg, setResultMsg] = useState<string>('');
  const [resultWin, setResultWin] = useState<boolean>(false);
  const [lastWinAmt, setLastWinAmt] = useState<number>(0);

  // Live reference to latest user state so async timers / auto-spin never read stale balances
  const userRef = useRef<UserAccount>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Aviator state
  const [aviatorPhase, setAviatorPhase] = useState<'idle' | 'flying' | 'crashed' | 'cashed'>('idle');
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [flightProgress, setFlightProgress] = useState<number>(0);
  const [autoCashEnabled, setAutoCashEnabled] = useState<boolean>(false);
  const [autoCashTarget, setAutoCashTarget] = useState<string>('2.00');
  const [recentCrashes, setRecentCrashes] = useState<number[]>([1.84, 3.42, 1.15, 7.21, 2.08, 1.46]);
  const timerRef = useRef<number | null>(null);
  const crashPointRef = useRef<number>(2.0);
  const activeBetRef = useRef<number>(0);
  const activeRoundUserRef = useRef<UserAccount | null>(null);

  // Slots 5x3 state
  const [slotGrid, setSlotGrid] = useState<SlotSymbol[]>(() =>
    buildRandomGrid(getThemeSymbols(game?.id ?? 'super-ace'))
  );
  const [winningCells, setWinningCells] = useState<number[]>([]);
  const [comboIndex, setComboIndex] = useState<number>(0);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [turbo, setTurbo] = useState<boolean>(false);
  const [autoLeft, setAutoLeft] = useState<number>(0);
  const autoTimerRef = useRef<number | null>(null);
  const spinTimeoutRef = useRef<number | null>(null);
  const spinFnRef = useRef<(() => void) | null>(null);

  // Cards (Hi-Lo / Baccarat) state
  const [baseCard, setBaseCard] = useState<{ val: number; suit: string }>({ val: 7, suit: '♠' });
  const [drawnCard, setDrawnCard] = useState<{ val: number; suit: string } | null>(null);
  const [cardStreak, setCardStreak] = useState<number>(0);
  const cardTimeoutRef = useRef<number | null>(null);

  // Wheel state
  const [wheelAngle, setWheelAngle] = useState<number>(0);
  const [wheelSpinning, setWheelSpinning] = useState<boolean>(false);
  const wheelTimeoutRef = useRef<number | null>(null);

  const clearAllTimers = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    if (spinTimeoutRef.current) {
      window.clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    if (cardTimeoutRef.current) {
      window.clearTimeout(cardTimeoutRef.current);
      cardTimeoutRef.current = null;
    }
    if (wheelTimeoutRef.current) {
      window.clearTimeout(wheelTimeoutRef.current);
      wheelTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    if (game) {
      setBetAmount(1);
      setBetInput('1');
      setResultMsg('');
      setLastWinAmt(0);
      setAviatorPhase('idle');
      setMultiplier(1.0);
      setFlightProgress(0);
      setDrawnCard(null);
      setCardStreak(0);
      setComboIndex(0);
      setWinningCells([]);
      setSpinning(false);
      setWheelSpinning(false);
      setAutoLeft(0);
      setSlotGrid(buildRandomGrid(getThemeSymbols(game.id)));
    }
    return () => {
      clearAllTimers();
    };
  }, [game]);

  // Keep auto-spin hook unconditionally above the early return
  useEffect(() => {
    if (autoLeft > 0 && !spinning && game?.mode === 'slots') {
      autoTimerRef.current = window.setTimeout(() => {
        setAutoLeft((n) => Math.max(0, n - 1));
        spinFnRef.current?.();
      }, turbo ? 360 : 750);
    }
    return () => {
      if (autoTimerRef.current) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [autoLeft, spinning, turbo, game?.mode]);

  if (!game) return null;

  const totalBalance = roundMoney(user.mainBalance + user.bonusBalance);
  const symbols = getThemeSymbols(game.id);

  const selectBet = (val: number) => {
    playClickSound(soundOn);
    const clamped = roundMoney(Math.max(0.5, Math.min(val, 50000)));
    setBetAmount(clamped);
    setBetInput(clamped % 1 === 0 ? String(clamped) : clamped.toFixed(2));
  };

  const stepBet = (dir: -1 | 1) => {
    const idx = BET_TIERS.findIndex((t) => t >= betAmount);
    if (dir === 1) {
      const next =
        idx === -1
          ? BET_TIERS[BET_TIERS.length - 1]
          : BET_TIERS[idx] > betAmount
          ? BET_TIERS[idx]
          : BET_TIERS[Math.min(BET_TIERS.length - 1, idx + 1)];
      selectBet(next);
    } else {
      const prev =
        idx <= 0
          ? BET_TIERS[0]
          : BET_TIERS[Math.max(0, idx - 1)];
      selectBet(prev);
    }
  };

  const applyDebit = (amount: number): UserAccount | null => {
    const current = userRef.current;
    const avail = roundMoney(current.mainBalance + current.bonusBalance);
    if (amount < 0.5) {
      onToast('error', 'সর্বনিম্ন বাজি ৳0.50 (৫০ পয়সা)।');
      return null;
    }
    if (amount > avail) {
      onToast('error', 'পর্যাপ্ত ব্যালেন্স নেই। বাজির পরিমাণ কমান বা ডেমো ডিপোজিট করুন।');
      return null;
    }
    let nextMain = current.mainBalance;
    let nextBonus = current.bonusBalance;
    // Let players spend bonus balance seamlessly alongside main balance
    if (nextBonus >= amount) {
      nextBonus = roundMoney(nextBonus - amount);
    } else {
      const rem = roundMoney(amount - nextBonus);
      nextBonus = 0;
      nextMain = roundMoney(Math.max(0, nextMain - rem));
    }
    const updated: UserAccount = {
      ...current,
      mainBalance: nextMain,
      bonusBalance: nextBonus,
      totalWagered: roundMoney(current.totalWagered + amount),
      turnoverCompleted: roundMoney(current.turnoverCompleted + amount),
    };
    userRef.current = updated;
    onUpdateUser(updated);
    return updated;
  };

  const applyWinAndLog = (bet: number, win: number, mult: number) => {
    const current = userRef.current;
    const updated: UserAccount = {
      ...current,
      bonusBalance:
        current.mainBalance === 0 && current.bonusBalance >= 0
          ? roundMoney(current.bonusBalance + win)
          : current.bonusBalance,
      mainBalance:
        current.mainBalance === 0 && current.bonusBalance >= 0
          ? current.mainBalance
          : roundMoney(current.mainBalance + win),
    };
    userRef.current = updated;
    onUpdateUser(updated);
    addBetRecord({
      id: `bet_${Date.now()}_${Math.random()}`,
      userId: current.id,
      gameId: game.id,
      gameTitle: game.title,
      betAmount: roundMoney(bet),
      winAmount: roundMoney(win),
      multiplier: roundMoney(mult),
      createdAt: new Date().toISOString(),
    });
  };

  // --- AVIATOR LOGIC ---
  const cashOutAviatorAt = (targetMult: number) => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const win = roundMoney(activeBetRef.current * targetMult);
    setMultiplier(targetMult);
    setAviatorPhase('cashed');
    setRecentCrashes((prev) => [targetMult, ...prev].slice(0, 7));
    setResultWin(true);
    setLastWinAmt(win);
    setResultMsg(`ক্যাশআউট ${targetMult.toFixed(2)}x · জিতেছেন +৳${formatBDT(win)}!`);
    playWinSound(soundOn, targetMult >= 3);
    if (activeRoundUserRef.current) {
      applyWinAndLog(activeBetRef.current, win, targetMult);
      activeRoundUserRef.current = null;
    }
  };

  const startAviator = () => {
    if (aviatorPhase === 'flying') return;
    const debited = applyDebit(betAmount);
    if (!debited) return;

    playClickSound(soundOn);
    activeBetRef.current = betAmount;
    activeRoundUserRef.current = debited;

    const roll = Math.random();
    const crashPoint =
      roll < 0.2
        ? 1.05 + Math.random() * 0.4
        : roll < 0.68
        ? 1.45 + Math.random() * 2.4
        : roll < 0.92
        ? 3.85 + Math.random() * 6.5
        : 10.5 + Math.random() * 25;
    crashPointRef.current = roundMoney(crashPoint);

    setMultiplier(1.0);
    setFlightProgress(0);
    setResultMsg('');
    setLastWinAmt(0);
    setAviatorPhase('flying');

    const startTime = Date.now();
    const parsedAuto = Math.max(1.1, Number(autoCashTarget) || 2.0);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      const elapsedSec = (Date.now() - startTime) / 1000;
      const nextMult = roundMoney(Math.pow(1.0 + elapsedSec * 0.36, 1.55));
      const prog = Math.min(1, elapsedSec / 7.5);
      setFlightProgress(prog);

      if (autoCashEnabled && nextMult >= parsedAuto && parsedAuto < crashPointRef.current) {
        cashOutAviatorAt(parsedAuto);
        return;
      }

      if (nextMult >= crashPointRef.current) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setMultiplier(crashPointRef.current);
        setAviatorPhase('crashed');
        setRecentCrashes((prev) => [crashPointRef.current, ...prev].slice(0, 7));
        setResultWin(false);
        setLastWinAmt(0);
        setResultMsg(`${crashPointRef.current.toFixed(2)}x এ প্লেন উড়ে গেছে!`);
        playCrashSound(soundOn);
        addBetRecord({
          id: `bet_${Date.now()}`,
          userId: userRef.current.id,
          gameId: game.id,
          gameTitle: game.title,
          betAmount: activeBetRef.current,
          winAmount: 0,
          multiplier: 0,
          createdAt: new Date().toISOString(),
        });
        activeRoundUserRef.current = null;
      } else {
        setMultiplier(nextMult);
      }
    }, 55);
  };

  // --- 5x3 JILI SLOT LOGIC ---
  const executeSingleSpin = (onDone?: () => void) => {
    const debited = applyDebit(betAmount);
    if (!debited) {
      setAutoLeft(0);
      return;
    }

    setSpinning(true);
    setWinningCells([]);
    setResultMsg('');
    setLastWinAmt(0);
    playSpinSound(soundOn);

    const delay = turbo ? 220 : 480;
    if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
    spinTimeoutRef.current = window.setTimeout(() => {
      spinTimeoutRef.current = null;
      const nextGrid = buildRandomGrid(symbols);
      // Evaluate 3 horizontal rows + diagonals + wild substitution
      const lines = [
        [0, 1, 2, 3, 4],
        [5, 6, 7, 8, 9],
        [10, 11, 12, 13, 14],
        [0, 6, 12, 8, 4],
        [10, 6, 2, 8, 14],
      ];

      let matchedSet = new Set<number>();
      let totalBaseMult = 0;

      for (const line of lines) {
        const lineSyms = line.map((i) => nextGrid[i]);
        const target = lineSyms.find((s) => !s.isWild) || lineSyms[0];
        let count = 0;
        const hits: number[] = [];
        for (let k = 0; k < lineSyms.length; k++) {
          const sym = lineSyms[k];
          if (sym.id === target.id || sym.isWild) {
            count++;
            hits.push(line[k]);
          } else {
            break;
          }
        }
        if (count >= 3) {
          hits.forEach((h) => matchedSet.add(h));
          const lenBoost = count === 5 ? 3.5 : count === 4 ? 1.8 : 0.7;
          totalBaseMult += target.payout * lenBoost;
        }
      }

      // Bonus scatter win if 3+ wilds appear anywhere on board
      const wildIndices = nextGrid
        .map((s, idx) => (s.isWild ? idx : -1))
        .filter((idx) => idx >= 0);
      if (wildIndices.length >= 3 && matchedSet.size === 0) {
        wildIndices.forEach((idx) => matchedSet.add(idx));
        totalBaseMult += 2.2;
      }

      // Small frequent 2-of-a-kind feel on middle row (so ৳0.50-৳3 bonus spins feel lively!)
      if (matchedSet.size === 0 && Math.random() < 0.24) {
        const a = nextGrid[5];
        nextGrid[6] = a;
        nextGrid[7] = a;
        matchedSet.add(5);
        matchedSet.add(6);
        matchedSet.add(7);
        totalBaseMult += 1.2;
      }

      setSlotGrid(nextGrid);
      setSpinning(false);

      if (matchedSet.size > 0) {
        const comboMult = COMBO_LEVELS[comboIndex];
        const finalMult = roundMoney(totalBaseMult * comboMult);
        const win = roundMoney(betAmount * finalMult);
        setWinningCells(Array.from(matchedSet));
        setComboIndex((prev) => Math.min(COMBO_LEVELS.length - 1, prev + 1));
        setResultWin(true);
        setLastWinAmt(win);
        const tier = finalMult >= 10 ? 'MEGA WIN!' : finalMult >= 4 ? 'BIG WIN!' : 'জিতেছেন!';
        setResultMsg(`${tier} ${finalMult.toFixed(2)}x (${comboMult}x কম্বো) · +৳${formatBDT(win)}`);
        playWinSound(soundOn, finalMult >= 4);
        applyWinAndLog(betAmount, win, finalMult);
      } else {
        setComboIndex(0);
        setResultWin(false);
        setLastWinAmt(0);
        setResultMsg('ম্যাচ হয়নি — আবার স্পিন করুন!');
        addBetRecord({
          id: `bet_${Date.now()}`,
          userId: userRef.current.id,
          gameId: game.id,
          gameTitle: game.title,
          betAmount: roundMoney(betAmount),
          winAmount: 0,
          multiplier: 0,
          createdAt: new Date().toISOString(),
        });
      }

      if (onDone) onDone();
    }, delay);
  };

  spinFnRef.current = () => executeSingleSpin();

  const handleSlotSpinClick = () => {
    if (spinning) return;
    if (autoLeft > 0) {
      setAutoLeft(0);
      return;
    }
    executeSingleSpin();
  };

  // --- CARDS HI-LO LOGIC ---
  const playCardGuess = (guess: 'high' | 'low' | 'equal') => {
    const debited = applyDebit(betAmount);
    if (!debited) return;

    playClickSound(soundOn);
    const suits = ['♠', '♥', '♦', '♣'];
    const nextVal = Math.floor(Math.random() * 13) + 1;
    const nextSuit = suits[Math.floor(Math.random() * suits.length)];
    setDrawnCard({ val: nextVal, suit: nextSuit });

    const won =
      (guess === 'high' && nextVal > baseCard.val) ||
      (guess === 'low' && nextVal < baseCard.val) ||
      (guess === 'equal' && nextVal === baseCard.val);
    const mult = won ? (guess === 'equal' ? 8 : 1.9) : 0;
    const win = roundMoney(betAmount * mult);

    if (won) {
      setCardStreak((s) => s + 1);
      setResultWin(true);
      setLastWinAmt(win);
      setResultMsg(`সঠিক! কার্ড ${cardLabel(nextVal)}${nextSuit} · +৳${formatBDT(win)}`);
      playWinSound(soundOn, guess === 'equal');
      applyWinAndLog(betAmount, win, mult);
    } else {
      setCardStreak(0);
      setResultWin(false);
      setLastWinAmt(0);
      setResultMsg(`ভুল! পরের কার্ড ছিল ${cardLabel(nextVal)}${nextSuit}`);
      addBetRecord({
        id: `bet_${Date.now()}`,
        userId: userRef.current.id,
        gameId: game.id,
        gameTitle: game.title,
        betAmount: roundMoney(betAmount),
        winAmount: 0,
        multiplier: 0,
        createdAt: new Date().toISOString(),
      });
    }
    if (cardTimeoutRef.current) window.clearTimeout(cardTimeoutRef.current);
    cardTimeoutRef.current = window.setTimeout(() => {
      cardTimeoutRef.current = null;
      setBaseCard({ val: nextVal, suit: nextSuit });
      setDrawnCard(null);
    }, 850);
  };

  // --- WHEEL LOGIC ---
  const spinWheel = () => {
    if (wheelSpinning) return;
    const debited = applyDebit(betAmount);
    if (!debited) return;

    playSpinSound(soundOn);
    setWheelSpinning(true);
    setResultMsg('');
    setLastWinAmt(0);
    const segIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const segAngle = 360 / WHEEL_SEGMENTS.length;
    const target = wheelAngle + 1440 + (360 - segIdx * segAngle - segAngle / 2);
    setWheelAngle(target);

    if (wheelTimeoutRef.current) window.clearTimeout(wheelTimeoutRef.current);
    wheelTimeoutRef.current = window.setTimeout(() => {
      wheelTimeoutRef.current = null;
      setWheelSpinning(false);
      const seg = WHEEL_SEGMENTS[segIdx];
      const win = roundMoney(betAmount * seg.mult);
      if (win > 0) {
        setResultWin(true);
        setLastWinAmt(win);
        setResultMsg(`${seg.label} হিট করেছে! জিতলেন +৳${formatBDT(win)}`);
        playWinSound(soundOn, seg.mult >= 5);
        applyWinAndLog(betAmount, win, seg.mult);
      } else {
        setResultWin(false);
        setLastWinAmt(0);
        setResultMsg('0x — পরের স্পিনে চেষ্টা করুন!');
        addBetRecord({
          id: `bet_${Date.now()}`,
          userId: userRef.current.id,
          gameId: game.id,
          gameTitle: game.title,
          betAmount: roundMoney(betAmount),
          winAmount: 0,
          multiplier: 0,
          createdAt: new Date().toISOString(),
        });
      }
    }, 1850);
  };

  const cardLabel = (n: number) =>
    n === 1 ? 'A' : n === 11 ? 'J' : n === 12 ? 'Q' : n === 13 ? 'K' : String(n);
  const isRedSuit = (suit: string) => suit === '♥' || suit === '♦';

  // Aviator SVG coordinates along curve
  const planeX = 18 + flightProgress * 238;
  const planeY = 132 - Math.pow(flightProgress, 1.35) * 102;
  const curvePath = `M 18 132 Q ${18 + flightProgress * 115} 132 ${planeX} ${planeY}`;
  const fillPath = `${curvePath} L ${planeX} 132 Z`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-sm p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
    >
      <div className="w-full max-w-[490px] max-h-[94vh] flex flex-col rounded-2xl bg-[#101317] border border-[#ffd400]/50 shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Game Studio Top Bar */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-gradient-to-r from-[#1b1f26] via-[#231d0c] to-[#1b1f26] border-b border-[#ffd400]/25 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-[#ffe600] leading-tight truncate">
              {game.title}
            </h2>
            <p className="text-[11px] text-zinc-300 leading-tight">
              ব্যালেন্স:{' '}
              <span className="font-mono-num text-white font-bold">
                ৳{formatBDT(totalBalance)}
              </span>{' '}
              <span className="text-emerald-300 text-[10px]">
                (বোনাস: ৳{formatBDT(user.bonusBalance)})
              </span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              aria-label="সাউন্ড"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#ffe600] cursor-pointer"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-zinc-400" />}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDeposit();
              }}
              className="btn-gold-gloss h-8 px-2.5 rounded-lg text-[11px] font-extrabold cursor-pointer"
            >
              + জমা
            </button>
            <button
              type="button"
              onClick={() => {
                clearAllTimers();
                setAutoLeft(0);
                onClose();
              }}
              aria-label="বন্ধ করুন"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-rose-500/30 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {/* === AVIATOR ARENA === */}
          {game.mode === 'aviator' && (
            <div className="space-y-2.5">
              {/* Recent crash chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {recentCrashes.map((c, idx) => (
                  <span
                    key={idx}
                    className={`font-mono-num text-[11px] font-extrabold px-2 py-0.5 rounded-full shrink-0 border ${
                      c >= 5
                        ? 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40'
                        : c >= 2
                        ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                    }`}
                  >
                    {c.toFixed(2)}x
                  </span>
                ))}
              </div>

              {/* Flight Curve Canvas */}
              <div className="relative h-48 rounded-2xl bg-gradient-to-tr from-[#2a0610] via-[#121216] to-[#1a152e] border border-rose-500/40 overflow-hidden">
                <svg viewBox="0 0 280 150" className="w-full h-full">
                  <defs>
                    <linearGradient id="avFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(244,63,94,0.55)" />
                      <stop offset="100%" stopColor="rgba(244,63,94,0.03)" />
                    </linearGradient>
                  </defs>
                  {/* Grid */}
                  <g opacity="0.16" stroke="#f43f5e" strokeWidth="0.6">
                    {[30, 60, 90, 120].map((y) => (
                      <line key={y} x1="0" y1={y} x2="280" y2={y} />
                    ))}
                    {[56, 112, 168, 224].map((x) => (
                      <line key={x} x1={x} y1="0" x2={x} y2="150" />
                    ))}
                  </g>
                  {aviatorPhase !== 'idle' && (
                    <>
                      <path d={fillPath} fill="url(#avFill)" />
                      <path
                        d={curvePath}
                        fill="none"
                        stroke={aviatorPhase === 'crashed' ? '#71717a' : '#ff1e42'}
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      {aviatorPhase !== 'crashed' && (
                        <g transform={`translate(${planeX}, ${planeY}) rotate(-18)`}>
                          <path
                            d="M-12 4 L6 0 L16 -5 L19 -2 L10 2 L16 8 L11 9 L4 4 L-6 7 L-3 11 L-7 11 L-10 7 L-14 6 Z"
                            fill="#ff1e42"
                            stroke="#fecdd3"
                            strokeWidth="0.8"
                          />
                        </g>
                      )}
                    </>
                  )}
                </svg>

                {/* Multiplier Center Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span
                    className={`font-condensed font-extrabold text-6xl tracking-tight font-mono-num drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] ${
                      aviatorPhase === 'crashed'
                        ? 'text-rose-400'
                        : aviatorPhase === 'cashed'
                        ? 'text-emerald-400'
                        : 'text-white'
                    }`}
                  >
                    {multiplier.toFixed(2)}x
                  </span>
                  <span className="text-[11px] font-bold text-zinc-200 bg-black/50 px-2.5 py-0.5 rounded-full mt-1">
                    {aviatorPhase === 'idle' && 'বাজি ধরে ফ্লাইট শুরু করুন'}
                    {aviatorPhase === 'flying' && `সম্ভাব্য জয়: ৳${formatBDT(activeBetRef.current * multiplier)}`}
                    {aviatorPhase === 'crashed' && 'ফ্লাইট ক্র্যাশ!'}
                    {aviatorPhase === 'cashed' && `জয় +৳${formatBDT(lastWinAmt)}`}
                  </span>
                </div>
              </div>

              {/* Auto Cashout Bar */}
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#181c22] border border-white/10 px-3 py-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-zinc-200 font-medium">
                  <input
                    type="checkbox"
                    checked={autoCashEnabled}
                    onChange={(e) => setAutoCashEnabled(e.target.checked)}
                    className="accent-[#ffd400] w-4 h-4"
                  />
                  <span>অটো ক্যাশআউট</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="0.1"
                    min="1.1"
                    max="100"
                    value={autoCashTarget}
                    onChange={(e) => setAutoCashTarget(e.target.value)}
                    disabled={!autoCashEnabled}
                    className="w-20 h-7 px-2 rounded-lg bg-[#0b0d0e] border border-[#30363d] text-center font-mono-num text-xs font-bold text-[#ffe600] disabled:opacity-45"
                  />
                  <span className="text-zinc-400 font-bold">x</span>
                </div>
              </div>
            </div>
          )}

          {/* === 5x3 JILI-STYLE SLOTS ARENA === */}
          {game.mode === 'slots' && (
            <div className="space-y-2.5">
              {/* Cascade Combo Multiplier Bar */}
              <div className="flex items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#241a06] via-[#312306] to-[#241a06] border border-[#ffd400]/40 px-3 py-1.5">
                <span className="text-[11px] font-bold text-amber-200">কম্বো মাল্টিপ্লায়ার:</span>
                <div className="flex items-center gap-1.5">
                  {COMBO_LEVELS.map((lvl, idx) => (
                    <span
                      key={lvl}
                      className={`font-mono-num text-xs font-extrabold px-2 py-0.5 rounded-md transition-all ${
                        idx === comboIndex
                          ? 'bg-[#ffd400] text-[#141100] shadow-[0_0_10px_rgba(255,212,0,0.65)] scale-105'
                          : 'bg-black/40 text-zinc-400'
                      }`}
                    >
                      {lvl}x
                    </span>
                  ))}
                </div>
              </div>

              {/* 5x3 Reel Grid */}
              <div className="rounded-2xl bg-gradient-to-b from-[#2e2007] via-[#171206] to-[#0d0a04] border-2 border-[#ffd400]/55 p-2 sm:p-2.5 shadow-[inset_0_0_25px_rgba(0,0,0,0.8)]">
                <div className="grid grid-cols-5 gap-1.5">
                  {slotGrid.map((sym, idx) => {
                    const isHit = winningCells.includes(idx);
                    return (
                      <div
                        key={`${idx}-${sym.id}-${spinning ? 's' : 'i'}`}
                        className={`h-14 sm:h-16 rounded-lg bg-gradient-to-b ${sym.color} border-2 flex flex-col items-center justify-center font-extrabold text-xl sm:text-2xl text-slate-900 select-none transition-transform ${
                          isHit
                            ? 'border-[#ffe600] ring-2 ring-[#ffe600] scale-105 shadow-[0_0_14px_rgba(255,212,0,0.9)]'
                            : sym.isWild
                            ? 'border-amber-600'
                            : 'border-amber-950/60'
                        } ${spinning ? 'animate-pulse opacity-65' : 'animate-reel-stop'}`}
                      >
                        <span className="leading-none drop-shadow-sm">{sym.label}</span>
                        {sym.isWild && (
                          <span className="text-[7px] font-black tracking-wider bg-[#b91c1c] text-[#fef08a] px-1 rounded-sm mt-0.5 leading-tight">
                            WILD
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Auto & Turbo Controls */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundOn);
                    setTurbo((t) => !t);
                  }}
                  className={`h-9 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    turbo
                      ? 'bg-amber-500/25 border-[#ffd400] text-[#ffe600]'
                      : 'bg-[#1a1f25] border-white/10 text-zinc-300'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>টার্বো {turbo ? 'চালু' : 'বন্ধ'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundOn);
                    if (autoLeft > 0) {
                      setAutoLeft(0);
                    } else {
                      setAutoLeft(10);
                    }
                  }}
                  className={`h-9 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    autoLeft > 0
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                      : 'bg-[#1a1f25] border-white/10 text-zinc-300'
                  }`}
                >
                  <RotateCw className={`w-3.5 h-3.5 ${autoLeft > 0 ? 'animate-spin' : ''}`} />
                  <span>{autoLeft > 0 ? `অটো বন্ধ (${autoLeft})` : 'অটো স্পিন (10)'}</span>
                </button>
              </div>
            </div>
          )}

          {/* === CARDS HI-LO / BACCARAT ARENA === */}
          {game.mode === 'cards' && (
            <div className="rounded-2xl bg-gradient-to-b from-[#064e3b] via-[#06382b] to-[#022119] border-2 border-[#ffd400]/50 p-4 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-200 font-bold">রয়েল টেবিল</span>
                <span className="text-[#ffe600] font-bold">উইন স্ট্রিক: {cardStreak}</span>
              </div>
              <div className="flex items-center justify-center gap-5">
                <div className="text-center">
                  <p className="text-[10px] text-emerald-200 mb-1">বর্তমান কার্ড</p>
                  <div
                    className={`w-20 h-28 rounded-xl bg-white flex flex-col items-center justify-center text-3xl font-extrabold shadow-xl border-2 border-[#ffd400] ${
                      isRedSuit(baseCard.suit) ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    <span>{cardLabel(baseCard.val)}</span>
                    <span className="text-2xl leading-none">{baseCard.suit}</span>
                  </div>
                </div>
                <span className="text-[#ffe600] font-extrabold text-xl">VS</span>
                <div className="text-center">
                  <p className="text-[10px] text-emerald-200 mb-1">পরের কার্ড</p>
                  <div
                    className={`w-20 h-28 rounded-xl flex flex-col items-center justify-center text-3xl font-extrabold shadow-xl border-2 ${
                      drawnCard
                        ? `bg-white border-[#ffd400] ${
                            isRedSuit(drawnCard.suit) ? 'text-red-600' : 'text-slate-900'
                          }`
                        : 'bg-gradient-to-br from-purple-800 to-indigo-950 border-white/40 text-[#ffe600]'
                    }`}
                  >
                    {drawnCard ? (
                      <>
                        <span>{cardLabel(drawnCard.val)}</span>
                        <span className="text-2xl leading-none">{drawnCard.suit}</span>
                      </>
                    ) : (
                      '?'
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => playCardGuess('low')}
                  className="h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer active:scale-95 transition-transform"
                >
                  ছোট (1.9x)
                </button>
                <button
                  type="button"
                  onClick={() => playCardGuess('equal')}
                  className="h-11 rounded-xl btn-gold-gloss text-[#141100] text-xs font-extrabold cursor-pointer active:scale-95 transition-transform"
                >
                  সমান (8x)
                </button>
                <button
                  type="button"
                  onClick={() => playCardGuess('high')}
                  className="h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#052e16] text-xs font-extrabold cursor-pointer active:scale-95 transition-transform"
                >
                  বড় (1.9x)
                </button>
              </div>
            </div>
          )}

          {/* === SPIN WHEEL ARENA === */}
          {game.mode === 'wheel' && (
            <div className="rounded-2xl bg-gradient-to-b from-[#172554] via-[#0f172a] to-[#0b0d0e] border-2 border-[#ffd400]/45 p-4 flex flex-col items-center">
              <div className="relative w-48 h-48">
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[17px] border-t-[#ffd400] drop-shadow" />
                <div
                  className="w-full h-full rounded-full border-4 border-[#ffd400] overflow-hidden shadow-[0_0_26px_rgba(255,212,0,0.35)]"
                  style={{
                    transform: `rotate(${wheelAngle}deg)`,
                    transition: 'transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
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
                <div className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-gradient-to-b from-[#fff37a] to-[#c99200] border-2 border-white flex items-center justify-center text-[#141100] font-extrabold text-[11px] shadow-lg">
                  SPIN
                </div>
              </div>
            </div>
          )}

          {/* Result Banner */}
          {resultMsg && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                resultWin
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                  : 'bg-rose-500/15 text-rose-200 border border-rose-500/35'
              }`}
            >
              {resultWin ? <Trophy className="w-4 h-4 shrink-0 text-[#ffe600]" /> : <ShieldAlert className="w-4 h-4 shrink-0" />}
              <span>{resultMsg}</span>
            </div>
          )}

          {/* Full Casino Bet Controller (৳0.50, ৳1, ৳2, ৳3 ... MAX) */}
          <div className="rounded-xl bg-[#161a20] border border-white/10 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-zinc-300">বাজির পরিমাণ (সর্বনিম্ন ৳0.50)</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={aviatorPhase === 'flying' || spinning || wheelSpinning}
                  onClick={() => stepBet(-1)}
                  aria-label="বাজি কমান"
                  className="w-7 h-7 rounded-lg bg-[#242a33] hover:bg-[#313946] text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#ffe600]">
                    ৳
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={betInput}
                    disabled={aviatorPhase === 'flying' || spinning || wheelSpinning}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setBetInput(raw);
                      const num = Number(raw);
                      if (Number.isFinite(num) && num >= 0.5) {
                        setBetAmount(roundMoney(num));
                      }
                    }}
                    className="w-20 h-7 pl-5 pr-1.5 rounded-lg bg-[#0b0d0e] border border-[#ffd400]/50 font-mono-num text-xs font-extrabold text-white text-center focus:outline-none disabled:opacity-40"
                  />
                </div>
                <button
                  type="button"
                  disabled={aviatorPhase === 'flying' || spinning || wheelSpinning}
                  onClick={() => stepBet(1)}
                  aria-label="বাজি বাড়ান"
                  className="w-7 h-7 rounded-lg bg-[#242a33] hover:bg-[#313946] text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={aviatorPhase === 'flying' || spinning || wheelSpinning || totalBalance < 0.5}
                  onClick={() => selectBet(totalBalance)}
                  className="h-7 px-2 rounded-lg bg-[#ffd400]/20 border border-[#ffd400]/50 text-[#ffe600] text-[10px] font-extrabold cursor-pointer disabled:opacity-40"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Scrollable Bet Chips: 0.50, 1, 2, 3, 5, 10 ... 5000 */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {BET_TIERS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  disabled={aviatorPhase === 'flying' || spinning || wheelSpinning}
                  onClick={() => selectBet(amt)}
                  className={`h-8 px-2.5 rounded-lg font-mono-num text-xs font-bold shrink-0 cursor-pointer transition-colors disabled:opacity-45 ${
                    betAmount === amt
                      ? 'bg-[#ffd400] text-[#141100] shadow'
                      : 'bg-[#222830] text-zinc-200 hover:bg-[#2d3540]'
                  }`}
                >
                  ৳{amt < 1 ? amt.toFixed(2) : amt}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Play Action */}
          {game.mode === 'aviator' && (
            <button
              type="button"
              onClick={
                aviatorPhase === 'flying'
                  ? () => cashOutAviatorAt(multiplier)
                  : startAviator
              }
              className={`w-full h-12 rounded-xl text-base font-extrabold cursor-pointer transition-transform active:scale-[0.98] ${
                aviatorPhase === 'flying'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-[#052e16] shadow-[0_0_22px_rgba(16,185,129,0.55)]'
                  : 'btn-gold-gloss text-[#141100]'
              }`}
            >
              {aviatorPhase === 'flying'
                ? `ক্যাশআউট করুন (৳${formatBDT(activeBetRef.current * multiplier)})`
                : `বাজি ধরুন ও উড়ান (৳${formatBDT(betAmount)})`}
            </button>
          )}

          {game.mode === 'slots' && (
            <button
              type="button"
              disabled={spinning && autoLeft === 0}
              onClick={handleSlotSpinClick}
              className="w-full h-12 rounded-xl btn-gold-gloss text-[#141100] text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.98]"
            >
              <RotateCw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
              <span>
                {autoLeft > 0
                  ? `অটো চলছে (${autoLeft}) · থামান`
                  : spinning
                  ? 'ঘুরছে...'
                  : `স্পিন করুন (৳${formatBDT(betAmount)})`}
              </span>
            </button>
          )}

          {game.mode === 'wheel' && (
            <button
              type="button"
              disabled={wheelSpinning}
              onClick={spinWheel}
              className="w-full h-12 rounded-xl btn-gold-gloss text-[#141100] text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.98]"
            >
              <RotateCw className={`w-5 h-5 ${wheelSpinning ? 'animate-spin' : ''}`} />
              <span>
                {wheelSpinning ? 'চাকা ঘুরছে...' : `ঘোরান (৳${formatBDT(betAmount)})`}
              </span>
            </button>
          )}

          <p className="text-[10px] text-center text-zinc-500">
            ভার্চুয়াল ডেমো বিনোদন গেম · বোনাস ব্যালেন্স দিয়ে ৫০ পয়সা থেকে শুরু করে যেকোনো বেটে খেলতে পারবেন।
          </p>
        </div>
      </div>
    </div>
  );
};
