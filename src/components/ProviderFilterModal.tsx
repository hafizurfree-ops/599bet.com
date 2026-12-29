import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SLOT_PROVIDERS } from '../data/games';

interface ProviderFilterModalProps {
  open: boolean;
  selectedProviders: string[];
  onClose: () => void;
  onConfirm: (nextSelected: string[]) => void;
}

export const ProviderFilterModal: React.FC<ProviderFilterModalProps> = ({
  open,
  selectedProviders,
  onClose,
  onConfirm,
}) => {
  const [draft, setDraft] = useState<string[]>(selectedProviders);

  useEffect(() => {
    if (open) {
      setDraft(selectedProviders.length > 0 ? selectedProviders : ['ALL']);
    }
  }, [open, selectedProviders]);

  if (!open) return null;

  const toggleProvider = (id: string) => {
    if (id === 'ALL') {
      setDraft(['ALL']);
      return;
    }
    setDraft((prev) => {
      const clean = prev.filter((item) => item !== 'ALL');
      if (clean.includes(id)) {
        const next = clean.filter((item) => item !== id);
        return next.length === 0 ? ['ALL'] : next;
      }
      return [...clean, id];
    });
  };

  const handleReset = () => {
    setDraft(['ALL']);
  };

  const handleConfirm = () => {
    onConfirm(draft.length === 0 ? ['ALL'] : draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[#333436] via-[#28292b] to-[#1e1f21] safe-area-top safe-area-bottom"
      role="dialog"
      aria-modal="true"
      aria-label="স্লট প্রোভাইডার নির্বাচন"
    >
      {/* Subtle Top Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 shrink-0">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-[#ffe600] leading-tight">
            স্লট প্রোভাইডার নির্বাচন করুন
          </h2>
          <p className="text-[11px] text-zinc-300">
            {draft.includes('ALL')
              ? 'সব প্রোভাইডার নির্বাচিত'
              : `${draft.length}টি প্রোভাইডার নির্বাচিত`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 4-Column Oval Provider Grid (matches screenshot verbatim) */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-3.5 max-w-4xl w-full mx-auto">
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 sm:gap-2.5">
          {SLOT_PROVIDERS.map((prov) => {
            const active = draft.includes(prov.id);
            return (
              <button
                key={prov.id}
                type="button"
                onClick={() => toggleProvider(prov.id)}
                className={`h-9 sm:h-10 px-1.5 rounded-full border flex flex-col items-center justify-center transition-all active:scale-95 cursor-pointer overflow-hidden ${
                  active
                    ? 'btn-gold-gloss border-[#fff59d] text-[#141100] shadow-[0_0_12px_rgba(255,212,0,0.45)]'
                    : 'bg-[#2a2b2d] border-white/80 hover:border-[#ffe600] text-white'
                }`}
              >
                <span
                  className={`font-display font-extrabold leading-none truncate max-w-full ${
                    prov.label.length > 8
                      ? 'text-[9px] sm:text-[10px]'
                      : prov.label.length > 5
                      ? 'text-[10px] sm:text-[11px]'
                      : 'text-[12px] sm:text-[13px]'
                  } ${prov.italic ? 'italic' : ''}`}
                >
                  {prov.label}
                </span>
                {prov.sub && (
                  <span
                    className={`text-[7px] font-bold leading-none mt-0.5 tracking-wider truncate max-w-full ${
                      active ? 'text-[#3b2c00]' : 'text-zinc-300'
                    }`}
                  >
                    {prov.sub}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pinned Reset / Confirm Bottom Bar (matches screenshot verbatim) */}
      <div className="shrink-0 px-3 sm:px-5 pt-2.5 pb-3 bg-[#1f2022]/95 border-t border-white/10">
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="h-11 rounded-xl bg-gradient-to-b from-[#4a4b4d] to-[#2e2f31] border border-white/75 text-white font-bold text-sm sm:text-base active:scale-[0.98] transition-transform cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="h-11 rounded-xl btn-gold-gloss text-[#141100] font-extrabold text-sm sm:text-base active:scale-[0.98] transition-transform cursor-pointer"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};
