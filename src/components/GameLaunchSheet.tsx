import React from 'react';
import { X } from 'lucide-react';
import { GameItem } from '../types';
import { GameArtwork } from './GameArtwork';

interface GameLaunchSheetProps {
  game: GameItem | null;
  onClose: () => void;
  onPlay: (game: GameItem) => void;
  onFreeTrial: (game: GameItem) => void;
}

export const GameLaunchSheet: React.FC<GameLaunchSheetProps> = ({
  game,
  onClose,
  onPlay,
  onFreeTrial,
}) => {
  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[520px] rounded-t-3xl bg-white text-slate-900 px-5 pt-4 pb-7 shadow-[0_-12px_40px_rgba(0,0,0,0.45)] animate-reel-stop safe-area-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating circular close button at top-right edge */}
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute -top-11 right-4 w-8 h-8 rounded-full bg-white text-slate-800 shadow-lg flex items-center justify-center hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4.5 h-4.5 stroke-[2.5]" />
        </button>

        {/* Overlapping Game Card + Provider / Title */}
        <div className="flex items-start gap-4 mb-5">
          <div className="-mt-14 w-32 sm:w-36 shrink-0 rounded-2xl overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.38)] ring-2 ring-white bg-[#101317]">
            <GameArtwork game={game} />
          </div>
          <div className="pt-1 min-w-0">
            <p className="text-sm font-medium text-slate-500 leading-tight">
              {game.provider}
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight mt-0.5 truncate">
              {game.title}
            </h2>
            <p className="text-[11px] font-semibold text-emerald-700 mt-1.5">
              সর্বনিম্ন বেট ৳0.50 · BUY BONUS উপলব্ধ
            </p>
          </div>
        </div>

        {/* Play & Free Trial Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onPlay(game)}
            className="w-full h-11 rounded-lg bg-[#1e88e5] hover:bg-[#1976d2] active:scale-[0.99] text-white text-[15px] font-bold shadow-sm transition-all cursor-pointer"
          >
            Play
          </button>
          <button
            type="button"
            onClick={() => onFreeTrial(game)}
            className="w-full h-11 rounded-lg bg-white hover:bg-sky-50 active:scale-[0.99] border border-[#1e88e5] text-[#1e88e5] text-[15px] font-bold transition-all cursor-pointer"
          >
            Free Trial
          </button>
        </div>
      </div>
    </div>
  );
};
