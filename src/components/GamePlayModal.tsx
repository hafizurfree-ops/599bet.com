import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Coins,
  Minus,
  Plus,
  RotateCw,
  ShieldAlert,
  Sparkles,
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
import { SlotSymbol, SuperAceCard } from './SuperAceCard';

interface GamePlayModalProps {
  game: GameItem | null;
  user: UserAccount | null;
  isTrial?: boolean;
  onClose: () => void;
  onUpdateUser: (updated: UserAccount) => void;
  onOpenDeposit: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

const TRIAL_START_BALANCE = 10000;

const SUPER_ACE_SYMBOLS: SlotSymbol[] = [
  { id: 'wild-gold', label: 'WILD', isWild: true, payout: 6, color: '', variant: 'gold-wild' },
  { id: 'wild-green', label: 'WILD', isWild: true, payout: 5.5, color: '', variant: 'green-wild' },
  { id: 'ace', label: 'A', payout: 3.5, color: '', variant: 'ace' },
  { id: 'king', label: 'K', payout: 2.8, color: '', variant: 'king' },
  { id: 'queen', label: 'Q', payout: 2.2, color: '', variant: 'queen' },
  { id: 'jack', label: 'J', payout: 1.7, color: '', variant: 'jack' },
  { id: 'spade', label: '♠', payout: 1.25, color: '', variant: 'spade' },
  { id: 'heart', label: '♥', payout: 1.2, color: '', variant: 'heart' },
  { id: 'diamond', label: '♦', payout: 1.15, color: '', variant: 'diamond' },
  { id: 'club', label: '♣', payout: 1.1, color: '', variant: 'club' },
];

const SLOT_THEMES: Record<string, SlotSymbol[]> = {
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

function isCardSlotGame(gameId: string): boolean {
  return (
    gameId === 'super-ace' ||
    gameId === 'super-ace-deluxe' ||
    gameId.includes('ace') ||
    gameId.includes('joker') ||
    gameId.includes('card')
  );
}

function getThemeSymbols(gameId: string): SlotSymbol[] {
  if (isCardSlotGame(gameId)) return SUPER_ACE_SYMBOLS;
  if (gameId === 'sugar-teddy') return SLOT_THEMES['sugar-teddy'];
  if (gameId === 'wild-bounty') return SLOT_THEMES['wild-bounty'];
  if (gameId === 'super-elements') return SLOT_THEMES['super-elements'];
  return SLOT_THEMES.default;
}

// Initial Super Ace showcase board matching screenshot (A, K, Q, J, Spade columns!)
function buildShowcaseCardGrid(): SlotSymbol[] {
  const cols = [
    SUPER_ACE_SYMBOLS[2], // A
    SUPER_ACE_SYMBOLS[3], // K
    SUPER_ACE_SYMBOLS[4], // Q
    SUPER_ACE_SYMBOLS[5], // J
    SUPER_ACE_SYMBOLS[6], // Spade
  ];
  const grid: SlotSymbol[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      grid.push({
        ...cols[col],
        isGoldenCard: row === 0 && col === 1, // Gold King highlight like screenshot!
      });
    }
  }
  return grid;
}

function buildRandomGrid(
  symbols: SlotSymbol[],
  isCardTheme: boolean,
  isFreeGame: boolean
): SlotSymbol[] {
  const wildChance = isFreeGame ? 0.14 : 0.08;
  return Array.from({ length: 20 }, (_, idx) => {
    const col = idx % 5;
    const roll = Math.random();
    if (roll < wildChance) {
      if (isCardTheme) {
        return Math.random() < 0.5 ? symbols[0] : symbols[1];
      }
      return symbols[0];
    }
    const startIdx = isCardTheme ? 2 : 1;
    const sym = symbols[startIdx + Math.floor(Math.random() * (symbols.length - startIdx))];
    // Golden cards appear on middle reels (cols 1, 2, 3) like authentic Super Ace
    const isGoldenCard =
      isCardTheme && (col === 1 || col === 2 || col === 3) && Math.random() < (isFreeGame ? 0.25 : 0.14);
    return { ...sym, isGoldenCard };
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

const NORMAL_COMBOS = [1, 2, 3, 5];
const FREE_GAME_COMBOS = [2, 4, 6, 10];

function roundMoney(n: number): number {
  return Number((Number.isFinite(n) ? n : 0).toFixed(2));
}

export const GamePlayModal: React.FC<GamePlayModalProps> = ({
  game,
  user,
  isTrial = false,
  onClose,
  onUpdateUser,
  onOpenDeposit,
  onToast,
}) => {
  const [betAmount, setBetAmount] = useState<number>(isCardSlotGame(game?.id ?? '') ? 2 : 1);
  const [betInput, setBetInput] = useState<string>(isCardSlotGame(game?.id ?? '') ? '2' : '1');
  const [betMenuOpen, setBetMenuOpen] = useState<boolean>(false);
  const [buyModalOpen, setBuyModalOpen] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [resultMsg, setResultMsg] = useState<string>('');
  const [resultWin, setResultWin] = useState<boolean>(false);
  const [lastWinAmt, setLastWinAmt] = useState<number>(0);

  // Local trial balance (only used when isTrial is true)
  const [trialBalance, setTrialBalance] = useState<number>(TRIAL_START_BALANCE);
  const trialBalanceRef = useRef<number>(TRIAL_START_BALANCE);
  useEffect(() => {
    trialBalanceRef.current = trialBalance;
  }, [trialBalance]);

  // Live reference to latest user state
  const userRef = useRef<UserAccount | null>(user);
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
  const activeRoundReadyRef = useRef<boolean>(false);

  // Slots 5x4 state
  const [slotGrid, setSlotGrid] = useState<SlotSymbol[]>(() =>
    isCardSlotGame(game?.id ?? '')
      ? buildShowcaseCardGrid()
      : buildRandomGrid(getThemeSymbols(game?.id ?? 'super-ace'), false, false)
  );
  const [winningCells, setWinningCells] = useState<number[]>([]);
  const [comboIndex, setComboIndex] = useState<number>(0);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [turbo, setTurbo] = useState<boolean>(false);
  const [autoLeft, setAutoLeft] = useState<number>(0);
  const [freeSpinsLeft, setFreeSpinsLeft] = useState<number>(0);
  const [freeSpinTotalWin, setFreeSpinTotalWin] = useState<number>(0);
  const [superFreeActive, setSuperFreeActive] = useState<boolean>(false);
  const autoTimerRef = useRef<number | null>(null);
  const spinTimeoutRef = useRef<number | null>(null);
  const spinFnRef = useRef<(() => void) | null>(null);

  // Cards (Hi-Lo) state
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
      const cardSlot = isCardSlotGame(game.id);
      setBetAmount(cardSlot ? 2 : 1);
      setBetInput(cardSlot ? '2' : '1');
      setBetMenuOpen(false);
      setBuyModalOpen(false);
      setResultMsg('');
      setLastWinAmt(0);
      setTrialBalance(TRIAL_START_BALANCE);
      trialBalanceRef.current = TRIAL_START_BALANCE;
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
      setFreeSpinsLeft(0);
      setFreeSpinTotalWin(0);
      setSuperFreeActive(false);
      setSlotGrid(
        cardSlot
          ? buildShowcaseCardGrid()
          : buildRandomGrid(getThemeSymbols(game.id), false, false)
      );
    }
    return () => {
      clearAllTimers();
    };
  }, [game]);

  // Keep auto-spin AND free-spin driver unconditionally ABOVE early return
  useEffect(() => {
    const shouldDrive =
      game?.mode === 'slots' && !spinning && (freeSpinsLeft > 0 || autoLeft > 0);
    if (shouldDrive) {
      autoTimerRef.current = window.setTimeout(() => {
        if (freeSpinsLeft > 0) {
          spinFnRef.current?.();
        } else if (autoLeft > 0) {
          setAutoLeft((n) => Math.max(0, n - 1));
          spinFnRef.current?.();
        }
      }, turbo ? 360 : 760);
    }
    return () => {
      if (autoTimerRef.current) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [autoLeft, freeSpinsLeft, spinning, turbo, game?.mode]);

  if (!game) return null;

  const cardSlot = isCardSlotGame(game.id);
  const symbols = getThemeSymbols(game.id);
  const activeCombos = freeSpinsLeft > 0 || superFreeActive ? FREE_GAME_COMBOS : NORMAL_COMBOS;
  const totalBalance = isTrial
    ? roundMoney(trialBalance)
    : user
    ? roundMoney(user.mainBalance + user.bonusBalance)
    : 0;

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
      const prev = idx <= 0 ? BET_TIERS[0] : BET_TIERS[Math.max(0, idx - 1)];
      selectBet(prev);
    }
  };

  const applyDebit = (amount: number): boolean => {
    if (amount < 0.5) {
      onToast('error', 'সর্বনিম্ন বাজি ৳0.50 (৫০ পয়সা)।');
      return false;
    }
    if (isTrial) {
      if (amount > trialBalanceRef.current) {
        onToast('error', 'ট্রায়াল ব্যালেন্স শেষ। রিলোড করে আবার ট্রায়াল শুরু করুন।');
        return false;
      }
      const next = roundMoney(trialBalanceRef.current - amount);
      trialBalanceRef.current = next;
      setTrialBalance(next);
      return true;
    }
    const current = userRef.current;
    if (!current) return false;
    const avail = roundMoney(current.mainBalance + current.bonusBalance);
    if (amount > avail) {
      onToast('error', 'পর্যাপ্ত ব্যালেন্স নেই। বেট কমান বা ফ্রি ট্রায়াল খেলুন।');
      return false;
    }
    let nextMain = current.mainBalance;
    let nextBonus = current.bonusBalance;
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
    return true;
  };

  const applyWinAndLog = (bet: number, win: number, mult: number) => {
    if (isTrial) {
      const next = roundMoney(trialBalanceRef.current + win);
      trialBalanceRef.current = next;
      setTrialBalance(next);
      return;
    }
    const current = userRef.current;
    if (!current) return;
    const creditBonus = current.mainBalance === 0 && current.bonusBalance >= 0;
    const updated: UserAccount = {
      ...current,
      bonusBalance: creditBonus ? roundMoney(current.bonusBalance + win) : current.bonusBalance,
      mainBalance: creditBonus ? current.mainBalance : roundMoney(current.mainBalance + win),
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

  const logLossIfPlayMode = (bet: number) => {
    if (isTrial || !userRef.current) return;
    addBetRecord({
      id: `bet_${Date.now()}_${Math.random()}`,
      userId: userRef.current.id,
      gameId: game.id,
      gameTitle: game.title,
      betAmount: roundMoney(bet),
      winAmount: 0,
      multiplier: 0,
      createdAt: new Date().toISOString(),
    });
  };

  // --- BUY BONUS (FREE SPINS) ---
  const purchaseBonusSpins = (spinsCount: number, costMultiplier: number, isSuper: boolean) => {
    const cost = roundMoney(betAmount * costMultiplier);
    if (!applyDebit(cost)) return;
    playWinSound(soundOn, true);
    setBuyModalOpen(false);
    setBetMenuOpen(false);
    setFreeSpinsLeft(spinsCount);
    setFreeSpinTotalWin(0);
    setSuperFreeActive(isSuper);
    setComboIndex(0);
    setResultWin(true);
    setResultMsg(
      `${isSuper ? 'SUPER ' : ''}${spinsCount} ফ্রি স্পিন চালু হয়েছে! (×2 → ×10)`
    );
    onToast(
      'success',
      `৳${formatBDT(cost)} দিয়ে ${spinsCount}টি ফ্রি স্পিন কেনা হয়েছে!`
    );
  };

  // --- 5x4 SUPER ACE / SLOT SPIN LOGIC ---
  const executeSingleSpin = () => {
    const usingFreeSpin = freeSpinsLeft > 0;
    if (!usingFreeSpin) {
      if (!applyDebit(betAmount)) {
        setAutoLeft(0);
        return;
      }
    } else {
      setFreeSpinsLeft((n) => Math.max(0, n - 1));
    }

    setBetMenuOpen(false);
    setSpinning(true);
    setWinningCells([]);
    setResultMsg('');
    if (!usingFreeSpin) setLastWinAmt(0);
    playSpinSound(soundOn);

    const delay = turbo ? 210 : 480;
    if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
    spinTimeoutRef.current = window.setTimeout(() => {
      spinTimeoutRef.current = null;
      const nextGrid = buildRandomGrid(symbols, cardSlot, usingFreeSpin || superFreeActive);

      // Evaluate 4 horizontal rows + V/diagonal lines across 5x4 (20 cells)
      const lines = [
        [0, 1, 2, 3, 4],
        [5, 6, 7, 8, 9],
        [10, 11, 12, 13, 14],
        [15, 16, 17, 18, 19],
        [0, 6, 12, 8, 4],
        [15, 11, 7, 13, 19],
      ];

      const matchedSet = new Set<number>();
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
          const lenBoost = count === 5 ? 3.2 : count === 4 ? 1.6 : 0.65;
          totalBaseMult += target.payout * lenBoost;
        }
      }

      // Free Spins / Gold Card friendly hit feel so play feels authentic and lively
      const hitChance = usingFreeSpin ? 0.52 : 0.27;
      if (matchedSet.size === 0 && Math.random() < hitChance) {
        const rowOffset = Math.floor(Math.random() * 4) * 5;
        const pick = symbols[Math.min(symbols.length - 1, cardSlot ? 2 + Math.floor(Math.random() * 5) : 1 + Math.floor(Math.random() * (symbols.length - 1)))];
        nextGrid[rowOffset] = pick;
        nextGrid[rowOffset + 1] = { ...pick, isGoldenCard: cardSlot && Math.random() < 0.5 };
        nextGrid[rowOffset + 2] = usingFreeSpin ? symbols[0] : pick;
        matchedSet.add(rowOffset);
        matchedSet.add(rowOffset + 1);
        matchedSet.add(rowOffset + 2);
        totalBaseMult += usingFreeSpin ? 1.6 : 1.05;
      }

      setSlotGrid(nextGrid);
      setSpinning(false);

      const combos = usingFreeSpin || superFreeActive ? FREE_GAME_COMBOS : NORMAL_COMBOS;
      if (matchedSet.size > 0) {
        const comboMult = combos[comboIndex];
        const finalMult = roundMoney(totalBaseMult * comboMult);
        const win = roundMoney(betAmount * finalMult);
        setWinningCells(Array.from(matchedSet));
        setComboIndex((prev) => Math.min(combos.length - 1, prev + 1));
        setResultWin(true);
        setLastWinAmt(win);
        if (usingFreeSpin) setFreeSpinTotalWin((w) => roundMoney(w + win));
        const tier = finalMult >= 10 ? 'MEGA WIN!' : finalMult >= 4 ? 'BIG WIN!' : 'WIN';
        setResultMsg(`${tier} ${finalMult.toFixed(2)}x (×${comboMult}) · +৳${formatBDT(win)}`);
        playWinSound(soundOn, finalMult >= 4);
        applyWinAndLog(usingFreeSpin ? 0 : betAmount, win, finalMult);
      } else {
        setComboIndex(0);
        setResultWin(false);
        setResultMsg(usingFreeSpin ? 'পরের ফ্রি স্পিন...' : '');
        if (!usingFreeSpin) {
          setLastWinAmt(0);
          logLossIfPlayMode(betAmount);
        }
      }

      // Reset Super Free mode indicator once last free spin finishes
      if (usingFreeSpin && freeSpinsLeft === 1) {
        setSuperFreeActive(false);
        setComboIndex(0);
      }
    }, delay);
  };

  spinFnRef.current = () => executeSingleSpin();

  const handleSlotSpinClick = () => {
    if (spinning) return;
    if (autoLeft > 0 && freeSpinsLeft === 0) {
      setAutoLeft(0);
      return;
    }
    executeSingleSpin();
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
    if (activeRoundReadyRef.current) {
      applyWinAndLog(activeBetRef.current, win, targetMult);
      activeRoundReadyRef.current = false;
    }
  };

  const startAviator = () => {
    if (aviatorPhase === 'flying') return;
    if (!applyDebit(betAmount)) return;
    playClickSound(soundOn);
    activeBetRef.current = betAmount;
    activeRoundReadyRef.current = true;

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
        logLossIfPlayMode(activeBetRef.current);
        activeRoundReadyRef.current = false;
      } else {
        setMultiplier(nextMult);
      }
    }, 55);
  };

  // --- CARDS HI-LO LOGIC ---
  const playCardGuess = (guess: 'high' | 'low' | 'equal') => {
    if (!applyDebit(betAmount)) return;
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
      setResultMsg(`সঠিক! ${cardLabel(nextVal)}${nextSuit} · +৳${formatBDT(win)}`);
      playWinSound(soundOn, guess === 'equal');
      applyWinAndLog(betAmount, win, mult);
    } else {
      setCardStreak(0);
      setResultWin(false);
      setLastWinAmt(0);
      setResultMsg(`ভুল! পরের কার্ড ছিল ${cardLabel(nextVal)}${nextSuit}`);
      logLossIfPlayMode(betAmount);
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
    if (!applyDebit(betAmount)) return;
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
        logLossIfPlayMode(betAmount);
      }
    }, 1850);
  };

  const cardLabel = (n: number) =>
    n === 1 ? 'A' : n === 11 ? 'J' : n === 12 ? 'Q' : n === 13 ? 'K' : String(n);
  const isRedSuit = (suit: string) => suit === '♥' || suit === '♦';

  const handleClose = () => {
    clearAllTimers();
    setAutoLeft(0);
    setFreeSpinsLeft(0);
    onClose();
  };

  // ==========================================================
  // === AUTHENTIC FULL-SCREEN SLOT CABINET (SCREENSHOT 2) ===
  // ==========================================================
  if (game.mode === 'slots') {
    const buy50Cost = roundMoney(betAmount * 50);
    const buy80Cost = roundMoney(betAmount * 80);

    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090d16] safe-area-top safe-area-bottom"
        role="dialog"
        aria-modal="true"
        aria-label={game.title}
      >
        <div className="relative w-full max-w-[460px] h-full sm:h-[94vh] sm:max-h-[820px] sm:rounded-3xl flex flex-col overflow-hidden bg-gradient-to-b from-[#111526] via-[#2b130a] to-[#082422] shadow-2xl border border-[#ffd400]/25">
          {/* Top Bar: Exit arrow, mode pill, sound, and glowing BUY BONUS badge */}
          <div className="relative flex items-center justify-between px-3 pt-2 pb-1 z-20 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClose}
                aria-label="বের হন"
                className="w-8 h-8 rounded-full bg-black/45 border border-white/15 flex items-center justify-center text-white cursor-pointer hover:bg-rose-600/40"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setSoundOn((v) => !v)}
                aria-label="সাউন্ড"
                className="w-8 h-8 rounded-full bg-black/45 border border-white/15 flex items-center justify-center text-[#ffe600] cursor-pointer"
              >
                {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-zinc-400" />}
              </button>
              {isTrial ? (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-sky-500/25 border border-sky-400/50 text-sky-200">
                  FREE TRIAL
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenDeposit();
                  }}
                  className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#ffd400]/20 border border-[#ffd400]/50 text-[#ffe600] cursor-pointer"
                >
                  + জমা
                </button>
              )}
            </div>

            {/* Glowing Ruby-Gold BUY BONUS Badge (Matching Screenshot 2!) */}
            <button
              type="button"
              disabled={spinning || freeSpinsLeft > 0}
              onClick={() => {
                playClickSound(soundOn);
                setBuyModalOpen(true);
              }}
              className="relative px-3 py-1.5 rounded-full bg-gradient-to-b from-[#ff3b4e] via-[#b91c1c] to-[#7f1d1d] border-2 border-[#fde047] shadow-[0_0_18px_rgba(251,191,36,0.65)] active:scale-95 transition-transform cursor-pointer disabled:opacity-50"
            >
              <span className="block text-[10px] font-black leading-none text-[#fef08a] drop-shadow">
                BUY
              </span>
              <span className="block text-[11px] font-black leading-tight text-white tracking-wide drop-shadow">
                BONUS
              </span>
            </button>
          </div>

          {/* Wood Header + Title + Golden Combo Multiplier Bar */}
          <div className="px-3 pt-1 pb-2 bg-gradient-to-b from-[#3d1f0d] to-[#261106] border-y-2 border-[#854d0e] shadow-inner shrink-0">
            <h2 className="text-center font-condensed text-2xl sm:text-3xl font-extrabold tracking-wide text-gold-gradient drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-none">
              {game.title}
            </h2>

            {/* Multiplier Bar: x1 x2 x3 x5 (or x2 x4 x6 x10 in Free Game) */}
            <div className="mt-2 mx-auto max-w-[300px] h-9 rounded-full bg-gradient-to-b from-[#fde68a] via-[#f59e0b] to-[#b45309] border-2 border-[#fef08a] shadow-[inset_0_2px_4px_rgba(0,0,0,0.25),0_3px_10px_rgba(0,0,0,0.5)] flex items-center justify-around px-3">
              {activeCombos.map((lvl, idx) => (
                <span
                  key={lvl}
                  className={`font-mono-num text-lg sm:text-xl font-black transition-all ${
                    idx === comboIndex
                      ? 'text-[#fff7ed] scale-125 drop-shadow-[0_0_8px_rgba(239,68,68,0.95)]'
                      : 'text-[#451a03]/85'
                  }`}
                >
                  ×{lvl}
                </span>
              ))}
            </div>

            {/* Free Spins Banner OR Wild Showcase Line */}
            <div className="mt-1.5 flex items-center justify-center gap-2 text-[11px] font-bold">
              {freeSpinsLeft > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-gradient-to-r from-red-600 via-amber-500 to-red-600 text-white font-extrabold shadow animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" />
                  FREE SPINS বাকি: {freeSpinsLeft} · মোট জয়: ৳{formatBDT(freeSpinTotalWin)}
                </span>
              ) : (
                <span className="text-amber-200/90 flex items-center gap-1.5">
                  <span>গোল্ড কার্ড জিতলেই</span>
                  <span className="bg-amber-500 text-[#141100] font-black text-[9px] px-1.5 rounded-sm">
                    WILD
                  </span>
                  <span>· সর্বোচ্চ ১০০০x+ জয়!</span>
                </span>
              )}
            </div>
          </div>

          {/* 5x4 Playing Card Reel Grid */}
          <div className="flex-1 min-h-0 flex flex-col justify-center px-2 py-2 bg-[#0b1f1e]">
            <div className="rounded-xl bg-[#091817] border-2 border-[#a16207] p-1.5 shadow-[inset_0_0_24px_rgba(0,0,0,0.85)]">
              <div className="grid grid-cols-5 gap-1">
                {slotGrid.map((sym, idx) => (
                  <SuperAceCard
                    key={`${idx}-${sym.id}-${spinning ? 's' : 'i'}`}
                    symbol={sym}
                    isCardTheme={cardSlot}
                    isHit={winningCells.includes(idx)}
                    spinning={spinning}
                  />
                ))}
              </div>
            </div>

            {/* Floating Result Toast inside cabinet */}
            <div className="h-7 flex items-center justify-center mt-1.5">
              {resultMsg && (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-3 py-0.5 rounded-full ${
                    resultWin
                      ? 'bg-amber-400/20 border border-[#ffe600]/60 text-[#ffe600]'
                      : 'bg-black/45 text-zinc-300'
                  }`}
                >
                  {resultWin && <Trophy className="w-3 h-3" />}
                  {resultMsg}
                </span>
              )}
            </div>
          </div>

          {/* Bottom Emerald Felt Control Deck (Matching Screenshot 2!) */}
          <div className="relative bg-gradient-to-b from-[#0f453e] via-[#092e2a] to-[#061d1b] border-t-4 border-[#9a6324] px-4 pt-2.5 pb-3 shrink-0 shadow-[0_-6px_20px_rgba(0,0,0,0.6)]">
            {/* WIN Readout */}
            <div className="flex items-center justify-center gap-4 mb-2">
              <span className="text-xs font-extrabold tracking-widest text-[#fde047]">WIN</span>
              <span className="font-mono-num text-xl font-black text-white min-w-[78px] text-center drop-shadow">
                {lastWinAmt.toFixed(2)}
              </span>
            </div>

            {/* Controls Row: Bet Coin Button | Giant Gold Spin | Auto | Turbo */}
            <div className="flex items-center justify-center gap-4 sm:gap-5">
              {/* Bet Selector Coin Button */}
              <button
                type="button"
                disabled={spinning || freeSpinsLeft > 0}
                onClick={() => {
                  playClickSound(soundOn);
                  setBetMenuOpen((v) => !v);
                }}
                className="flex flex-col items-center gap-0.5 cursor-pointer disabled:opacity-50"
              >
                <div className="w-11 h-11 rounded-full bg-gradient-to-b from-[#475569] to-[#1e293b] border-2 border-[#cbd5e1] flex items-center justify-center text-[#86efac] shadow-lg active:scale-95 transition-transform">
                  <Coins className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-white leading-none">
                  Bet {betAmount < 1 ? betAmount.toFixed(2) : betAmount}
                </span>
              </button>

              {/* Center Giant Golden Spin Button */}
              <button
                type="button"
                disabled={spinning && autoLeft === 0 && freeSpinsLeft === 0}
                onClick={handleSlotSpinClick}
                aria-label="স্পিন করুন"
                className="w-20 h-20 rounded-full bg-gradient-to-b from-[#fff380] via-[#eab308] to-[#a16207] p-1 border-2 border-[#fef9c3] shadow-[0_0_24px_rgba(234,179,8,0.6),inset_0_2px_6px_rgba(255,255,255,0.6)] active:scale-95 transition-transform cursor-pointer flex items-center justify-center"
              >
                <div className="w-full h-full rounded-full border-2 border-[#92400e]/60 flex flex-col items-center justify-center">
                  {freeSpinsLeft > 0 ? (
                    <>
                      <span className="text-[9px] font-black text-[#451a03] leading-none">FREE</span>
                      <span className="font-mono-num text-xl font-black text-[#7f1d1d] leading-tight">
                        {freeSpinsLeft}
                      </span>
                    </>
                  ) : autoLeft > 0 ? (
                    <>
                      <span className="text-[9px] font-black text-[#451a03] leading-none">STOP</span>
                      <span className="font-mono-num text-lg font-black text-[#7f1d1d] leading-tight">
                        {autoLeft}
                      </span>
                    </>
                  ) : (
                    <RotateCw
                      className={`w-9 h-9 text-[#713f12] stroke-[2.75] ${
                        spinning ? 'animate-spin' : ''
                      }`}
                    />
                  )}
                </div>
              </button>

              {/* Auto Spin Button */}
              <button
                type="button"
                disabled={freeSpinsLeft > 0}
                onClick={() => {
                  playClickSound(soundOn);
                  setAutoLeft((n) => (n > 0 ? 0 : 10));
                }}
                className="flex flex-col items-center gap-0.5 cursor-pointer disabled:opacity-50"
              >
                <div
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-lg transition-colors ${
                    autoLeft > 0
                      ? 'bg-rose-600 border-rose-200 text-white'
                      : 'bg-gradient-to-b from-[#6b532e] to-[#3f2f17] border-[#eab308] text-[#fef08a]'
                  }`}
                >
                  <RotateCw className={`w-4 h-4 ${autoLeft > 0 ? 'animate-spin' : ''}`} />
                </div>
                <span className="text-[10px] font-bold text-zinc-200 leading-none">
                  {autoLeft > 0 ? `Auto(${autoLeft})` : 'Auto'}
                </span>
              </button>

              {/* Turbo Button */}
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundOn);
                  setTurbo((t) => !t);
                }}
                className="flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <div
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-lg transition-colors ${
                    turbo
                      ? 'bg-amber-400 border-white text-[#451a03]'
                      : 'bg-gradient-to-b from-[#6b532e] to-[#3f2f17] border-[#eab308] text-[#fef08a]'
                  }`}
                >
                  <Zap className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-zinc-200 leading-none">
                  Turbo
                </span>
              </button>
            </div>

            {/* Bottom Balance Strip */}
            <div className="mt-2.5 flex items-center justify-between text-xs px-1">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-slate-700/80 text-[10px] font-bold text-slate-200">
                  {isTrial ? 'TRIAL' : 'DEMO'}
                </span>
                <span className="text-[#fde047] font-bold">Balance</span>
                <span className="font-mono-num font-extrabold text-white text-sm">
                  ৳{formatBDT(totalBalance)}
                </span>
              </div>
              <span className="text-[10px] text-emerald-200/80 font-semibold">
                Min ৳0.50
              </span>
            </div>

            {/* === BET SELECTOR POPOVER (৳0.50, ৳1, ৳2, ৳3 ... MAX) === */}
            {betMenuOpen && (
              <div className="absolute bottom-[132px] left-3 right-3 z-30 rounded-2xl bg-[#10161d]/97 border-2 border-[#ffd400]/60 shadow-[0_14px_38px_rgba(0,0,0,0.85)] p-3 space-y-2.5 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#ffe600]">
                    বেট সিলেক্ট করুন (৳0.50 – MAX)
                  </span>
                  <button
                    type="button"
                    onClick={() => setBetMenuOpen(false)}
                    className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Manual Input + Stepper */}
                <div className="flex items-center justify-between gap-2 bg-black/40 rounded-xl p-1.5">
                  <button
                    type="button"
                    onClick={() => stepBet(-1)}
                    className="w-8 h-8 rounded-lg bg-[#242c36] text-white flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1">
                    <span className="text-[#ffe600] font-bold">৳</span>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={betInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setBetInput(raw);
                        const num = Number(raw);
                        if (Number.isFinite(num) && num >= 0.5) setBetAmount(roundMoney(num));
                      }}
                      className="w-20 h-8 rounded-lg bg-[#0b0d0e] border border-[#ffd400]/50 font-mono-num text-sm font-extrabold text-white text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => stepBet(1)}
                    className="w-8 h-8 rounded-lg bg-[#242c36] text-white flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={totalBalance < 0.5}
                    onClick={() => selectBet(totalBalance)}
                    className="h-8 px-2.5 rounded-lg bg-[#ffd400] text-[#141100] text-[11px] font-black cursor-pointer disabled:opacity-40"
                  >
                    MAX
                  </button>
                </div>

                {/* Grid of Chips */}
                <div className="grid grid-cols-5 gap-1.5">
                  {BET_TIERS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        selectBet(amt);
                        setBetMenuOpen(false);
                      }}
                      className={`h-8 rounded-lg font-mono-num text-[11px] font-bold cursor-pointer transition-colors ${
                        betAmount === amt
                          ? 'bg-[#ffd400] text-[#141100] shadow'
                          : 'bg-[#1f2731] hover:bg-[#2a3543] text-zinc-100'
                      }`}
                    >
                      ৳{amt < 1 ? amt.toFixed(2) : amt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* === BUY BONUS (FREE SPINS) MODAL === */}
          {buyModalOpen && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
              <div className="w-full max-w-[350px] rounded-2xl bg-gradient-to-b from-[#3d160c] via-[#1c100b] to-[#0f1716] border-2 border-[#ffd400] p-4 space-y-3 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#ffe600]" />
                    <h3 className="text-base font-extrabold text-[#ffe600]">
                      BUY FREE SPINS
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBuyModalOpen(false)}
                    className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-amber-100/90 leading-relaxed">
                  বর্তমান বেট: <strong className="text-[#ffe600]">৳{formatBDT(betAmount)}</strong> · ফ্রি স্পিন চলাকালীন কম্বো মাল্টিপ্লায়ার <strong className="text-[#ffe600]">×2 → ×4 → ×6 → ×10</strong> হবে!
                </p>

                <button
                  type="button"
                  onClick={() => purchaseBonusSpins(10, 50, false)}
                  className="w-full rounded-xl bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b] border-2 border-[#fde047] p-3 flex items-center justify-between cursor-pointer active:scale-[0.98]"
                >
                  <div className="text-left">
                    <p className="text-sm font-black text-white">10 ফ্রি স্পিন</p>
                    <p className="text-[11px] text-amber-200">50× বেট · ×2 থেকে ×10 কম্বো</p>
                  </div>
                  <span className="font-mono-num text-sm font-black bg-[#ffd400] text-[#141100] px-2.5 py-1 rounded-lg">
                    ৳{formatBDT(buy50Cost)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => purchaseBonusSpins(15, 80, true)}
                  className="w-full rounded-xl bg-gradient-to-r from-[#92400e] via-[#d97706] to-[#b45309] border-2 border-[#fef08a] p-3 flex items-center justify-between cursor-pointer active:scale-[0.98]"
                >
                  <div className="text-left">
                    <p className="text-sm font-black text-white">15 সুপার ফ্রি স্পিন</p>
                    <p className="text-[11px] text-yellow-100">80× বেট · বেশি WILD ও গোল্ড কার্ড</p>
                  </div>
                  <span className="font-mono-num text-sm font-black bg-white text-[#451a03] px-2.5 py-1 rounded-lg">
                    ৳{formatBDT(buy80Cost)}
                  </span>
                </button>

                <p className="text-[10px] text-center text-zinc-400">
                  ব্যালেন্স: ৳{formatBDT(totalBalance)} ({isTrial ? 'ফ্রি ট্রায়াল ক্রেডিট' : 'ভার্চুয়াল ডেমো ব্যালেন্স'})
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================================
  // === AVIATOR / CARDS / WHEEL STUDIO MODAL ===
  // ==========================================================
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
        {/* Top Bar */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-gradient-to-r from-[#1b1f26] via-[#231d0c] to-[#1b1f26] border-b border-[#ffd400]/25 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-[#ffe600] leading-tight truncate">
                {game.title}
              </h2>
              {isTrial && (
                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-sky-500/25 border border-sky-400/50 text-sky-200">
                  TRIAL
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-300 leading-tight">
              ব্যালেন্স:{' '}
              <span className="font-mono-num text-white font-bold">
                ৳{formatBDT(totalBalance)}
              </span>
              {!isTrial && user && (
                <span className="text-emerald-300 text-[10px]">
                  {' '}
                  (বোনাস: ৳{formatBDT(user.bonusBalance)})
                </span>
              )}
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
            {!isTrial && (
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenDeposit();
                }}
                className="btn-gold-gloss h-8 px-2.5 rounded-lg text-[11px] font-extrabold cursor-pointer"
              >
                + জমা
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="বন্ধ করুন"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-rose-500/30 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {game.mode === 'aviator' && (
            <div className="space-y-2.5">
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
              <div className="relative h-48 rounded-2xl bg-gradient-to-tr from-[#2a0610] via-[#121216] to-[#1a152e] border border-rose-500/40 overflow-hidden">
                <svg viewBox="0 0 280 150" className="w-full h-full">
                  <defs>
                    <linearGradient id="avFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(244,63,94,0.55)" />
                      <stop offset="100%" stopColor="rgba(244,63,94,0.03)" />
                    </linearGradient>
                  </defs>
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
                  className="h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer active:scale-95"
                >
                  ছোট (1.9x)
                </button>
                <button
                  type="button"
                  onClick={() => playCardGuess('equal')}
                  className="h-11 rounded-xl btn-gold-gloss text-[#141100] text-xs font-extrabold cursor-pointer active:scale-95"
                >
                  সমান (8x)
                </button>
                <button
                  type="button"
                  onClick={() => playCardGuess('high')}
                  className="h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#052e16] text-xs font-extrabold cursor-pointer active:scale-95"
                >
                  বড় (1.9x)
                </button>
              </div>
            </div>
          )}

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

          {resultMsg && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                resultWin
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                  : 'bg-rose-500/15 text-rose-200 border border-rose-500/35'
              }`}
            >
              {resultWin ? <Trophy className="w-4 h-4 text-[#ffe600]" /> : <ShieldAlert className="w-4 h-4" />}
              <span>{resultMsg}</span>
            </div>
          )}

          {/* Bet Controller */}
          <div className="rounded-xl bg-[#161a20] border border-white/10 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-zinc-300">বাজির পরিমাণ (সর্বনিম্ন ৳0.50)</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={aviatorPhase === 'flying' || wheelSpinning}
                  onClick={() => stepBet(-1)}
                  className="w-7 h-7 rounded-lg bg-[#242a33] text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={betInput}
                  disabled={aviatorPhase === 'flying' || wheelSpinning}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setBetInput(raw);
                    const num = Number(raw);
                    if (Number.isFinite(num) && num >= 0.5) setBetAmount(roundMoney(num));
                  }}
                  className="w-20 h-7 px-2 rounded-lg bg-[#0b0d0e] border border-[#ffd400]/50 font-mono-num text-xs font-extrabold text-white text-center"
                />
                <button
                  type="button"
                  disabled={aviatorPhase === 'flying' || wheelSpinning}
                  onClick={() => stepBet(1)}
                  className="w-7 h-7 rounded-lg bg-[#242a33] text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={aviatorPhase === 'flying' || wheelSpinning || totalBalance < 0.5}
                  onClick={() => selectBet(totalBalance)}
                  className="h-7 px-2 rounded-lg bg-[#ffd400]/20 border border-[#ffd400]/50 text-[#ffe600] text-[10px] font-extrabold cursor-pointer disabled:opacity-40"
                >
                  MAX
                </button>
              </div>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {BET_TIERS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  disabled={aviatorPhase === 'flying' || wheelSpinning}
                  onClick={() => selectBet(amt)}
                  className={`h-8 px-2.5 rounded-lg font-mono-num text-xs font-bold shrink-0 cursor-pointer ${
                    betAmount === amt
                      ? 'bg-[#ffd400] text-[#141100]'
                      : 'bg-[#222830] text-zinc-200 hover:bg-[#2d3540]'
                  }`}
                >
                  ৳{amt < 1 ? amt.toFixed(2) : amt}
                </button>
              ))}
            </div>
          </div>

          {game.mode === 'aviator' && (
            <button
              type="button"
              onClick={aviatorPhase === 'flying' ? () => cashOutAviatorAt(multiplier) : startAviator}
              className={`w-full h-12 rounded-xl text-base font-extrabold cursor-pointer ${
                aviatorPhase === 'flying'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-[#052e16]'
                  : 'btn-gold-gloss text-[#141100]'
              }`}
            >
              {aviatorPhase === 'flying'
                ? `ক্যাশআউট করুন (৳${formatBDT(activeBetRef.current * multiplier)})`
                : `বাজি ধরুন ও উড়ান (৳${formatBDT(betAmount)})`}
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
              <span>{wheelSpinning ? 'চাকা ঘুরছে...' : `ঘোরান (৳${formatBDT(betAmount)})`}</span>
            </button>
          )}

          <p className="text-[10px] text-center text-zinc-500">
            ভার্চুয়াল ডেমো বিনোদন গেম · {isTrial ? 'ফ্রি ট্রায়াল ক্রেডিট' : 'বোনাস ব্যালেন্স'} দিয়ে ৳0.50 থেকে MAX বেটে খেলুন।
          </p>
        </div>
      </div>
    </div>
  );
};
