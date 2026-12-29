import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  Flame,
  Gift,
  Heart,
  Home,
  Handshake,
  Landmark,
  Plus,
  Search,
  SlidersHorizontal,
  User,
  Volume2,
  XCircle,
  Info,
} from 'lucide-react';
import {
  AuthModalState,
  BottomTab,
  CategoryId,
  GameItem,
  ToastMessage,
  UserAccount,
  WalletModalState,
} from './types';
import {
  CATEGORIES,
  GAMES,
  getSlotGamesByProviders,
  MARQUEE_ITEMS,
} from './data/games';
import {
  formatBDT,
  getActiveUser,
  getGuestFavorites,
  saveGuestFavorites,
  setActiveUserId,
  updateUser,
} from './utils/storage';
import {
  BkashMark,
  BrandLogo,
  CategoryIcon,
  GameArtwork,
  NagadMark,
  QuickIcon,
} from './components/GameArtwork';
import { HeroBanner } from './components/HeroBanner';
import { AuthModal } from './components/AuthModal';
import { WalletModal } from './components/WalletModal';
import { GamePlayModal } from './components/GamePlayModal';
import { PromoView } from './components/PromoView';
import { AgentView } from './components/AgentView';
import { MemberView } from './components/MemberView';
import { SupportModal } from './components/SupportModal';
import { ProviderFilterModal } from './components/ProviderFilterModal';
import { GameLaunchSheet } from './components/GameLaunchSheet';

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(() => getActiveUser());
  const [guestFavs, setGuestFavs] = useState<string[]>(() => getGuestFavorites());
  const [activeTab, setActiveTab] = useState<BottomTab>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('hot');
  const [selectedProviders, setSelectedProviders] = useState<string[]>(['ALL']);
  const [providerModalOpen, setProviderModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [authModal, setAuthModal] = useState<AuthModalState>({ open: false, mode: 'login' });
  const [walletModal, setWalletModal] = useState<WalletModalState>({
    open: false,
    tab: 'deposit',
  });
  const [selectedLaunchGame, setSelectedLaunchGame] = useState<GameItem | null>(null);
  const [playingGame, setPlayingGame] = useState<GameItem | null>(null);
  const [playTrial, setPlayTrial] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    // Keep synced across browser tabs if needed
    const onStorage = () => {
      setUser(getActiveUser());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleUpdateUser = useCallback((updated: UserAccount) => {
    updateUser(updated);
    setUser(updated);
  }, []);

  const handleAuthSuccess = useCallback(
    (authedUser: UserAccount, isNew?: boolean) => {
      setUser(authedUser);
      setAuthModal({ open: false, mode: 'login' });
      if (isNew) {
        showToast(
          'success',
          'অভিনন্দন! সাইন আপ করার সাথে সাথে ফ্রি ৳১৯৯ ভার্চুয়াল বোনাস যোগ হয়েছে। এখনই যেকোনো গেম খেলুন!'
        );
      } else {
        showToast('success', `স্বাগতম ফিরে আসার জন্য, ${authedUser.displayName}!`);
      }
    },
    [showToast]
  );

  const handleLogout = useCallback(() => {
    setActiveUserId(null);
    setUser(null);
    setActiveTab('home');
    showToast('info', 'সফলভাবে লগআউট হয়েছে।');
  }, [showToast]);

  const openAuth = useCallback((mode: 'login' | 'register') => {
    setAuthModal({ open: true, mode });
  }, []);

  const openWallet = useCallback(
    (tab: 'deposit' | 'withdraw' | 'history', preselectBonus?: boolean) => {
      if (!user) {
        showToast('info', 'ডিপোজিট বা উত্তোলনের জন্য প্রথমে লগইন বা রেজিস্টার করুন।');
        setAuthModal({ open: true, mode: 'login' });
        return;
      }
      setWalletModal({ open: true, tab, preselectBonus });
    },
    [user, showToast]
  );

  const favorites = user ? user.favoriteGameIds : guestFavs;

  const toggleFavorite = useCallback(
    (e: React.MouseEvent, gameId: string) => {
      e.stopPropagation();
      const exists = favorites.includes(gameId);
      const next = exists
        ? favorites.filter((id) => id !== gameId)
        : [...favorites, gameId];
      if (user) {
        handleUpdateUser({ ...user, favoriteGameIds: next });
      } else {
        setGuestFavs(next);
        saveGuestFavorites(next);
      }
    },
    [favorites, user, handleUpdateUser]
  );

  const handleLaunchGame = useCallback((game: GameItem) => {
    setSelectedLaunchGame(game);
  }, []);

  const handleConfirmPlay = useCallback(
    (game: GameItem) => {
      setSelectedLaunchGame(null);
      if (!user) {
        showToast('info', 'নিজের ব্যালেন্স ও ৳১৯৯ বোনাস নিয়ে খেলতে রেজিস্টার/লগইন করুন, অথবা Free Trial দিন।');
        setAuthModal({ open: true, mode: 'register' });
        return;
      }
      setPlayTrial(false);
      setPlayingGame(game);
    },
    [user, showToast]
  );

  const handleConfirmFreeTrial = useCallback((game: GameItem) => {
    setSelectedLaunchGame(null);
    setPlayTrial(true);
    setPlayingGame(game);
  }, []);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const pool =
        activeCategory === 'slots'
          ? getSlotGamesByProviders(selectedProviders)
          : GAMES;
      return pool.filter(
        (g) =>
          g.title.toLowerCase().includes(q) || g.provider.toLowerCase().includes(q)
      );
    }
    if (activeCategory === 'hot') {
      return GAMES.filter((g) => g.isHot);
    }
    if (activeCategory === 'slots') {
      return getSlotGamesByProviders(selectedProviders);
    }
    if (activeCategory === 'favorites') {
      return GAMES.filter((g) => favorites.includes(g.id));
    }
    return GAMES.filter((g) => g.category === activeCategory);
  }, [activeCategory, favorites, searchQuery, selectedProviders]);

  const currentCatMeta = CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];
  const totalBalance = user ? user.mainBalance + user.bonusBalance : 0;

  return (
    <div className="min-h-screen bg-[#0b0d0e] text-white flex flex-col pb-24">
      {/* Sticky Top Header (compact + safe-area aware for Android APK) */}
      <header className="sticky top-0 z-30 bg-[#0d1012]/95 backdrop-blur-md border-b border-white/10 safe-area-top">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              setActiveCategory('hot');
            }}
            className="cursor-pointer focus:outline-none shrink-0"
            aria-label="599bet হোম"
          >
            <BrandLogo />
          </button>

          {!user ? (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openAuth('login')}
                className="btn-silver-gloss h-8 sm:h-9 px-3 sm:px-5 rounded-lg text-xs sm:text-sm font-bold text-white whitespace-nowrap shrink-0 cursor-pointer transition-transform"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="btn-gold-gloss h-8 sm:h-9 px-3 sm:px-5 rounded-lg text-xs sm:text-sm font-extrabold text-[#141100] whitespace-nowrap shrink-0 cursor-pointer transition-transform"
              >
                Register
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openWallet('deposit')}
                className="flex items-center gap-1.5 h-7 sm:h-8 pl-2.5 pr-1 rounded-full bg-[#1a1e24] border border-[#ffd400]/55 hover:border-[#ffd400] transition-colors cursor-pointer"
              >
                <span className="font-mono-num text-[11px] sm:text-xs font-extrabold text-[#ffe600] whitespace-nowrap">
                  ৳{formatBDT(totalBalance)}
                </span>
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#ffd400] text-[#141100] flex items-center justify-center shrink-0">
                  <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('member')}
                aria-label="মেম্বার প্রোফাইল"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#fff066] to-[#b87e00] text-[#141100] font-extrabold text-xs sm:text-sm flex items-center justify-center cursor-pointer shrink-0 shadow"
              >
                {user.displayName.slice(0, 1).toUpperCase()}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-2.5 sm:pt-4 space-y-3 sm:space-y-4">
        {activeTab === 'home' && (
          <>
            {/* Announcement Marquee Strip */}
            <div className="flex items-center gap-2 rounded-full bg-[#24262a] border border-white/10 px-3 py-1.5 overflow-hidden">
              <Volume2 className="w-4 h-4 text-[#ffd400] shrink-0" />
              <div className="flex-1 overflow-hidden">
                <div className="animate-marquee flex items-center gap-10 text-xs sm:text-[13px] font-medium text-white whitespace-nowrap">
                  {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
                    <span key={i} className="inline-flex items-center gap-2">
                      <span className="text-[#ffe600]">•</span>
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast('info', 'ব্রাউজার মেনু থেকে "Add to Home Screen" দিয়ে অ্যাপ ইনস্টল করুন।')
                }
                className="flex items-center gap-1 text-[11px] font-extrabold text-[#ffe600] pl-2 border-l border-white/15 shrink-0 cursor-pointer"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>APP</span>
              </button>
            </div>

            {/* Hero Promotional Banner Carousel */}
            <HeroBanner
              onOpenDepositWithBonus={() => openWallet('deposit', true)}
              onOpenAgent={() => setActiveTab('agent')}
              onOpenPromo={() => setActiveTab('promotion')}
            />

            {/* Quick 5-Action Strip (matches screenshot) */}
            <div className="grid grid-cols-5 gap-1 rounded-2xl bg-[#131619] border border-white/10 py-2.5 px-1 sm:px-4">
              {(
                [
                  { id: 'hot', label: 'Hot Games', action: () => setActiveCategory('hot') },
                  { id: 'services', label: 'Services', action: () => setSupportOpen(true) },
                  { id: 'cashback', label: 'Cashback', action: () => setActiveTab('promotion') },
                  { id: 'agent', label: 'Agent', action: () => setActiveTab('agent') },
                  { id: 'reward', label: 'Reward', action: () => setActiveTab('promotion') },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className="flex flex-col items-center justify-center gap-1 py-1 rounded-xl hover:bg-white/5 active:scale-95 transition-all cursor-pointer min-h-[58px]"
                >
                  <QuickIcon id={item.id} />
                  <span className="text-[11px] sm:text-xs font-medium text-zinc-100 whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Main Lobby: Left Category Sidebar + Right Game Grid */}
            <section className="flex items-start gap-2.5 sm:gap-5 pt-1">
              {/* Vertical Category Sidebar */}
              <aside className="w-[74px] sm:w-[98px] lg:w-[140px] shrink-0 flex flex-col gap-2 sm:gap-2.5 sticky top-[68px]">
                {CATEGORIES.filter((c) => c.id !== 'hot' || activeCategory === 'hot').map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setSearchQuery('');
                        if (cat.id === 'slots') {
                          setProviderModalOpen(true);
                        }
                      }}
                      className={`flex flex-col lg:flex-row items-center lg:justify-start justify-center gap-1 lg:gap-2.5 rounded-xl py-2 lg:px-3 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-b from-[#2b2207] to-[#171408] border border-[#ffd400]/55 text-[#ffe600] shadow-[0_0_12px_rgba(255,212,0,0.18)]'
                          : 'bg-[#121518] border border-transparent hover:bg-[#1a1f24] text-zinc-300'
                      }`}
                    >
                      <CategoryIcon id={cat.id} active={isActive} />
                      <span className="text-[11px] sm:text-xs lg:text-sm font-semibold leading-tight text-center">
                        {cat.labelEn === 'Hot Games' ? 'Hot' : cat.labelEn}
                      </span>
                    </button>
                  );
                })}
              </aside>

              {/* Right Game Section */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Flame className="w-5 h-5 text-orange-500 fill-orange-500 shrink-0" />
                    <h2 className="font-display italic font-extrabold text-lg sm:text-xl text-[#ffd400] tracking-tight">
                      {searchQuery.trim() ? 'খোঁজার ফলাফল' : currentCatMeta.labelEn}
                    </h2>
                    {activeCategory === 'slots' && !searchQuery.trim() && (
                      <button
                        type="button"
                        onClick={() => setProviderModalOpen(true)}
                        className="ml-1 inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#24262a] hover:bg-[#31343a] border border-[#ffd400]/55 text-[11px] font-bold text-[#ffe600] cursor-pointer whitespace-nowrap"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>
                          {selectedProviders.includes('ALL')
                            ? 'All'
                            : selectedProviders.length === 1
                            ? selectedProviders[0]
                            : `${selectedProviders.length}টি`}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Subtle Search Bar */}
                  <div className="relative w-full sm:w-52">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="গেম খুঁজুন..."
                      className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#161a1f] border border-white/10 focus:border-[#ffd400]/70 focus:outline-none text-xs text-white placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                {filteredGames.length === 0 ? (
                  <div className="rounded-2xl bg-[#15181c] border border-white/10 py-10 px-4 text-center text-zinc-400">
                    <Heart className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-medium text-white">কোনো গেম পাওয়া যায়নি</p>
                    <p className="text-xs mt-1">অন্য ক্যাটাগরি নির্বাচন করুন বা পছন্দের গেম যোগ করুন।</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4">
                    {filteredGames.map((game) => {
                      const isFav = favorites.includes(game.id);
                      return (
                        <div key={game.id} className="group flex flex-col">
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => handleLaunchGame(game)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleLaunchGame(game);
                              }
                            }}
                            className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group-hover:border-[#ffd400]/70 shadow-lg transition-transform duration-200 group-hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                          >
                            <GameArtwork game={game} />
                            {/* Favorite Heart Button matching screenshot */}
                            <button
                              type="button"
                              onClick={(e) => toggleFavorite(e, game.id)}
                              aria-label={`${game.title} পছন্দের তালিকায় যোগ করুন`}
                              className="absolute top-1 right-1 z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                                  isFav
                                    ? 'text-[#ffe600] fill-[#ffe600]'
                                    : 'text-[#ffe600]'
                                }`}
                              />
                            </button>
                          </div>
                          <p className="mt-1.5 text-center text-[11px] sm:text-xs font-semibold text-zinc-100 leading-tight line-clamp-2">
                            {game.title}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Payment Methods Trust Footer Strip */}
                <div className="mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-zinc-300">পেমেন্ট মাধ্যম:</span>
                    <div className="flex items-center gap-1.5">
                      <BkashMark className="w-6 h-6" />
                      <span className="font-bold text-white">বিকাশ</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <NagadMark className="w-6 h-6" />
                      <span className="font-bold text-white">নগদ</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-500 text-center sm:text-right">
                    ডেমো বিনোদন অ্যাপ — সকল ব্যালেন্স ও লেনদেন ব্রাউজারের লোকাল স্টোরেজে সংরক্ষিত।
                  </p>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'promotion' && (
          <PromoView
            user={user}
            onRequireAuth={() => openAuth('register')}
            onOpenDepositWithBonus={() => openWallet('deposit', true)}
            onOpenAgent={() => setActiveTab('agent')}
            onUpdateUser={handleUpdateUser}
            onToast={showToast}
          />
        )}

        {activeTab === 'agent' && (
          <AgentView
            user={user}
            onRequireAuth={() => openAuth('login')}
            onUpdateUser={handleUpdateUser}
            onToast={showToast}
          />
        )}

        {activeTab === 'member' && (
          <MemberView
            user={user}
            onOpenAuth={openAuth}
            onOpenWallet={(t) => openWallet(t)}
            onOpenAgent={() => setActiveTab('agent')}
            onOpenGames={() => {
              setActiveTab('home');
              setActiveCategory('hot');
            }}
            onOpenSupport={() => setSupportOpen(true)}
            onUpdateUser={handleUpdateUser}
            onToast={showToast}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Floating Bottom Navigation Bar (matches screenshot with glowing gold center Promotion orb) */}
      <nav
        aria-label="প্রধান নেভিগেশন"
        className="fixed bottom-0 inset-x-0 z-40 pointer-events-none safe-area-bottom"
      >
        <div className="max-w-lg lg:max-w-2xl mx-auto px-0 sm:px-4 pointer-events-auto">
          <div className="relative bottom-nav-glass rounded-t-[24px] sm:rounded-t-3xl h-[62px] sm:h-[66px] grid grid-cols-5 items-center px-1 shadow-[0_-6px_30px_rgba(0,0,0,0.6)]">
            {/* Home */}
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer"
            >
              <Home
                className={`w-6 h-6 transition-colors ${
                  activeTab === 'home' ? 'text-[#ffe600]' : 'text-zinc-200'
                }`}
              />
              <span
                className={`text-[11px] font-semibold ${
                  activeTab === 'home' ? 'text-[#ffe600]' : 'text-zinc-100'
                }`}
              >
                Home
              </span>
            </button>

            {/* Deposit */}
            <button
              type="button"
              onClick={() => openWallet('deposit')}
              className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer"
            >
              <Landmark className="w-6 h-6 text-[#ffd400]" />
              <span className="text-[11px] font-semibold text-zinc-100">Deposit</span>
            </button>

            {/* Center Elevated Promotion Orb */}
            <div className="relative flex flex-col items-center justify-center h-full">
              <button
                type="button"
                onClick={() => setActiveTab('promotion')}
                className={`absolute -top-5 w-[68px] h-[68px] rounded-full promo-orb flex flex-col items-center justify-center border-2 border-[#fff48a] transition-transform active:scale-95 cursor-pointer ${
                  activeTab === 'promotion' ? 'scale-105' : ''
                }`}
              >
                <Gift className="w-7 h-7 text-[#dc2626] drop-shadow-sm" />
                <span className="text-[10px] font-extrabold text-[#1c1400] leading-none mt-0.5">
                  Promotion
                </span>
              </button>
            </div>

            {/* Agent */}
            <button
              type="button"
              onClick={() => setActiveTab('agent')}
              className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer"
            >
              <Handshake
                className={`w-6 h-6 transition-colors ${
                  activeTab === 'agent' ? 'text-[#ffe600]' : 'text-[#f5c08a]'
                }`}
              />
              <span
                className={`text-[11px] font-semibold ${
                  activeTab === 'agent' ? 'text-[#ffe600]' : 'text-zinc-100'
                }`}
              >
                Agent
              </span>
            </button>

            {/* Member */}
            <button
              type="button"
              onClick={() => setActiveTab('member')}
              className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer"
            >
              <User
                className={`w-6 h-6 transition-colors ${
                  activeTab === 'member' ? 'text-[#ffe600]' : 'text-sky-300'
                }`}
              />
              <span
                className={`text-[11px] font-semibold ${
                  activeTab === 'member' ? 'text-[#ffe600]' : 'text-zinc-100'
                }`}
              >
                Member
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Modals */}
      <AuthModal
        open={authModal.open}
        mode={authModal.mode}
        onClose={() => setAuthModal({ open: false, mode: authModal.mode })}
        onModeChange={(mode) => setAuthModal({ open: true, mode })}
        onAuthSuccess={handleAuthSuccess}
      />

      {user && (
        <WalletModal
          open={walletModal.open}
          initialTab={walletModal.tab}
          preselectBonus={walletModal.preselectBonus}
          user={user}
          onClose={() => setWalletModal((prev) => ({ ...prev, open: false }))}
          onUpdateUser={handleUpdateUser}
          onToast={showToast}
        />
      )}

      <GameLaunchSheet
        game={selectedLaunchGame}
        onClose={() => setSelectedLaunchGame(null)}
        onPlay={handleConfirmPlay}
        onFreeTrial={handleConfirmFreeTrial}
      />

      {playingGame && (playTrial || user) && (
        <GamePlayModal
          key={`${playingGame.id}-${playTrial ? 'trial' : 'play'}`}
          game={playingGame}
          user={user}
          isTrial={playTrial}
          onClose={() => setPlayingGame(null)}
          onUpdateUser={handleUpdateUser}
          onOpenDeposit={() => openWallet('deposit')}
          onToast={showToast}
        />
      )}

      <SupportModal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        onToast={showToast}
      />

      <ProviderFilterModal
        open={providerModalOpen}
        selectedProviders={selectedProviders}
        onClose={() => setProviderModalOpen(false)}
        onConfirm={(next) => {
          setSelectedProviders(next);
          setActiveCategory('slots');
        }}
      />

      {/* Toast Stack */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-[92%] max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold shadow-2xl border backdrop-blur-md ${
              t.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-400/50 text-emerald-100'
                : t.type === 'error'
                ? 'bg-rose-950/95 border-rose-400/50 text-rose-100'
                : 'bg-zinc-900/95 border-[#ffd400]/50 text-[#fff3b0]'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {t.type === 'error' && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-[#ffd400] shrink-0" />}
            <span className="leading-snug">{t.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
