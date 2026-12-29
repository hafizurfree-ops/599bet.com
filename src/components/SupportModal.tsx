import React, { useState } from 'react';
import { ChevronDown, Headphones, Send, X } from 'lucide-react';
import { FAQS } from '../data/games';

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ open, onClose, onToast }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [message, setMessage] = useState('');

  if (!open) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setMessage('');
    onToast('success', 'আপনার বার্তা গৃহীত হয়েছে। আমাদের টিম শীঘ্রই উত্তর দেবে।');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="২৪/৭ কাস্টমার সাপোর্ট"
    >
      <div className="w-full sm:max-w-[440px] max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#13161a] border border-[#ffd400]/35 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-[#191d23] border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#ffd400]/20 text-[#ffe600] flex items-center justify-center">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">২৪/৭ সাপোর্ট সেন্টার</h2>
              <p className="text-[11px] text-zinc-400">বিকাশ, নগদ ও বোনাস সহায়তা</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#ffe600]">সাধারণ প্রশ্নোত্তর (FAQ)</p>
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#1a1f26] border border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                  className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-bold text-white cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[#ffe600] transition-transform ${
                      openIdx === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openIdx === idx && (
                  <p className="px-3.5 pb-3 text-xs text-zinc-300 leading-relaxed border-t border-white/5 pt-2">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="space-y-2 pt-2 border-t border-white/10">
            <label className="block text-xs font-bold text-white">সরাসরি মেসেজ পাঠান</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="আপনার সমস্যা লিখুন..."
                className="flex-1 h-11 px-3 rounded-xl bg-[#0b0d0e] border border-[#30363d] focus:border-[#ffd400] focus:outline-none text-xs sm:text-sm text-white placeholder:text-zinc-500"
              />
              <button
                type="submit"
                className="btn-gold-gloss h-11 px-4 rounded-xl flex items-center justify-center text-[#141100] cursor-pointer shrink-0"
                aria-label="পাঠান"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
