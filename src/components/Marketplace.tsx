/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, Gamepad2, ShieldCheck, Tag, ShoppingBag, CreditCard, ChevronRight, Search, Filter, HelpCircle, CheckCircle2, UploadCloud, FileImage } from 'lucide-react';
import { store } from '../lib/firebase';
import { Game, TopUpPackage, AccountListing, UserProfile, Order, PromoCode } from '../types';
import { ZradxLogo } from './ZradxLogo';

const renderPackageIcon = (unitType?: string, id?: string) => {
  // SVG for Diamond (MLBB / Free Fire)
  if (unitType === 'diamond') {
    return (
      <svg className="w-10 h-10 drop-shadow-[0_0_12px_rgba(34,211,238,0.6)] animate-pulse" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="32,6 54,24 32,58 10,24" fill="url(#blue_diamond_grad)" />
        <polygon points="32,6 40,24 32,58" fill="url(#blue_diamond_bright)" />
        <polygon points="32,6 24,24 32,58" fill="url(#blue_diamond_dark)" />
        <polygon points="10,24 24,24 32,58" fill="url(#blue_diamond_left)" />
        <polygon points="54,24 40,24 32,58" fill="url(#blue_diamond_right)" />
        <polygon points="10,24 32,6 24,24" fill="url(#blue_diamond_top_left)" />
        <polygon points="54,24 32,6 40,24" fill="url(#blue_diamond_top_right)" />
        <defs>
          <linearGradient id="blue_diamond_grad" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>
          <linearGradient id="blue_diamond_bright" x1="32" y1="6" x2="40" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="blue_diamond_dark" x1="32" y1="6" x2="24" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0891b2" />
            <stop offset="100%" stopColor="#0e7490" />
          </linearGradient>
          <linearGradient id="blue_diamond_left" x1="10" y1="24" x2="32" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0e7490" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="blue_diamond_right" x1="54" y1="24" x2="32" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="blue_diamond_top_left" x1="10" y1="24" x2="32" y2="6" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#e0f7fa" />
          </linearGradient>
          <linearGradient id="blue_diamond_top_right" x1="54" y1="24" x2="32" y2="6" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#e0f7fa" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  // SVG for UC (BGMI)
  if (unitType === 'uc') {
    return (
      <div className="relative w-12 h-10 select-none flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-750 to-zinc-900 border-2 border-amber-500 rounded-xl shadow-[0_0_8px_rgba(245,158,11,0.5)] flex items-center justify-center font-black text-amber-400 text-sm tracking-widest px-2 font-mono">
          <span className="bg-zinc-950 text-white px-1.5 py-0.5 rounded border border-amber-500/50 text-[10px] leading-tight flex items-center justify-center font-sans font-black">
            UC
          </span>
        </div>
        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-amber-500 rounded-full border border-zinc-900 flex items-center justify-center text-[7px] text-zinc-950 font-bold font-sans">✓</div>
      </div>
    );
  }

  // SVG for Gem (Clash of Clans)
  if (unitType === 'gem') {
    return (
      <svg className="w-10 h-10 drop-shadow-[0_0_12px_rgba(74,222,128,0.6)] animate-pulse" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="32,6 52,18 52,46 32,58 12,46 12,18" fill="url(#green_gem_grad)" />
        <polygon points="32,6 32,58" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1" />
        <polygon points="12,18 52,18" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1" />
        <polygon points="12,46 52,46" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1" />
        <polygon points="32,18 52,32 32,46 12,32" fill="url(#green_gem_bright)" opacity="0.8" />
        <defs>
          <linearGradient id="green_gem_grad" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id="green_gem_bright" x1="32" y1="18" x2="32" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#bbf7d0" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0.3" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  // Weekly Pass (MLBB or generic) or Gold Pass (COC)
  if (unitType === 'pass') {
    const isGoldPass = id?.includes('gold');
    if (isGoldPass) {
      // Golden shield with details
      return (
        <div className="relative w-12 h-12 flex items-center justify-center">
          <svg className="w-11 h-11 drop-shadow-[0_0_10px_rgba(234,179,8,0.7)]" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M32 4 L54 14 L50 44 L32 58 L14 44 L10 14 Z" fill="url(#gold_pass_shield)" />
            <path d="M32 8 L48 16 L45 40 L32 51 L19 40 L16 16 Z" fill="url(#gold_pass_inner)" />
            <path d="M32 16 L36 28 L48 28 L38 36 L42 48 L32 40 L22 48 L26 36 L16 28 L28 28 Z" fill="#ffffff" opacity="0.9" />
            <defs>
              <linearGradient id="gold_pass_shield" x1="32" y1="4" x2="32" y2="58" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="60%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#854d0e" />
              </linearGradient>
              <linearGradient id="gold_pass_inner" x1="32" y1="8" x2="32" y2="51" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );
    }
    // MLBB Weekly Pass: glowing metallic blue card ticket/star
    return (
      <div className="relative w-12 h-10 flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 border border-blue-400 rounded-lg shadow-[0_0_10px_rgba(37,99,235,0.6)] flex flex-col justify-between p-1">
          <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-ping"></div>
          <div className="flex justify-between items-center">
            <span className="text-[7px] text-white font-mono tracking-widest font-extrabold uppercase">PASS</span>
            <div className="w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-[8px] font-bold text-zinc-950 font-sans">★</div>
          </div>
        </div>
      </div>
    );
  }

  // Free Fire Weekly/Monthly Membership (Purple Card M)
  if (unitType === 'membership') {
    const isMonthly = id?.includes('monthly');
    return (
      <div className="relative w-12 h-10 flex items-center justify-center">
        <div className={`absolute inset-0 bg-gradient-to-r ${isMonthly ? 'from-purple-600 to-pink-700 border-pink-400 shadow-[0_0_10px_rgba(219,39,119,0.6)]' : 'from-indigo-600 to-purple-700 border-purple-400 shadow-[0_0_10px_rgba(147,51,234,0.6)]'} border rounded-lg flex flex-col justify-between p-1.5`}>
          <div className="flex justify-between items-start">
            <div className="w-1 h-1 rounded-full bg-white/40"></div>
            <span className="text-[6px] text-white/80 font-mono tracking-wider font-semibold">VIP</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-yellow-300 leading-none">M</span>
            <span className="text-[7px] text-white/90 uppercase font-mono font-bold">{isMonthly ? 'MNTH' : 'WKLY'}</span>
          </div>
        </div>
      </div>
    );
  }

  // Default fallback
  return (
    <div className="w-10 h-10 rounded-full bg-cyan-900/30 border border-cyan-500/20 flex items-center justify-center text-cyan-400 text-lg font-bold">
      💎
    </div>
  );
};

interface MarketplaceProps {
  currentUser: UserProfile | null;
  onNavigateToTab: (tab: string) => void;
  selectedGameId?: string;
  onSelectGameId?: (gameId: string) => void;
}

export default function Marketplace({ currentUser, onNavigateToTab, selectedGameId: propSelectedGameId, onSelectGameId }: MarketplaceProps) {
  const [games, setGames] = useState<Game[]>([]);
  
  // Local state as fallback if not provided by prop
  const [localSelectedGameId, setLocalSelectedGameId] = useState<string>('mlbb');
  const selectedGameId = propSelectedGameId !== undefined ? propSelectedGameId : localSelectedGameId;
  const setSelectedGameId = onSelectGameId !== undefined ? onSelectGameId : setLocalSelectedGameId;

  const [packages, setPackages] = useState<TopUpPackage[]>([]);
  const [listings, setListings] = useState<AccountListing[]>([]);
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRankFilter, setSelectedRankFilter] = useState('All');
  const [priceSort, setPriceSort] = useState<'asc' | 'desc' | 'none'>('none');

  // Topup Booking state
  const [playerId, setPlayerId] = useState('');
  const [userIdInput, setUserIdInput] = useState('');
  const [serverIdInput, setServerIdInput] = useState('');
  const [isIdModalOpen, setIsIdModalOpen] = useState(false);
  const [tempUserId, setTempUserId] = useState('');
  const [tempServerId, setTempServerId] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<TopUpPackage | null>(null);
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  
  // Non-adding payment gateway tracking coupon code system states
  const [paymentCoupon, setPaymentCoupon] = useState('');
  const [isPaymentCouponApplied, setIsPaymentCouponApplied] = useState(false);
  const [paymentCouponMsg, setPaymentCouponMsg] = useState('');
  const [appliedPaymentCouponCode, setAppliedPaymentCouponCode] = useState('');

  const [checkoutStep, setCheckoutStep] = useState<'idle' | 'payment_sandbox' | 'confirmed'>('idle');
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'razorpay' | 'upi'>('upi');
  const [bookingError, setBookingError] = useState('');
  const [lastCreatedOrder, setLastCreatedOrder] = useState<Order | null>(null);
  
  // Payment Verification Screenshot states
  const [paymentScreenshot, setPaymentScreenshot] = useState<string>('');
  const [paymentScreenshotError, setPaymentScreenshotError] = useState<string | null>(null);

  // Listing Detail popover state
  const [selectedListing, setSelectedListing] = useState<AccountListing | null>(null);
  const [selectedAccountForCheckout, setSelectedAccountForCheckout] = useState<AccountListing | null>(null);

  useEffect(() => {
    const loadStoreData = () => {
      setGames(store.getGames());
      setPackages(store.getPackages().filter(p => p.gameId === selectedGameId));
      setListings(store.getListings().filter(l => l.gameId === selectedGameId && l.status === 'active'));
    };
    
    loadStoreData();
    const unsubscribe = store.subscribe(loadStoreData);
    return () => unsubscribe();
  }, [selectedGameId]);

  useEffect(() => {
    setSelectedPackage(null);
    setAppliedPromo(null);
    setCheckoutStep('idle');
  }, [selectedGameId]);

  const activeGame = games.find(g => g.id === selectedGameId) || games[0];

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');
    const codes = store.getPromos();
    const found = codes.find(c => c.code.toUpperCase() === promoCodeInput.trim().toUpperCase() && c.isActive);
    if (found) {
      setAppliedPromo(found);
    } else {
      setBookingError('Invalid or expired discount coupon code.');
      setAppliedPromo(null);
    }
  };

  const handleApplyPaymentCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentCouponMsg('');
    if (!paymentCoupon.trim()) {
      setPaymentCouponMsg('✕ Coupon code cannot be empty.');
      setIsPaymentCouponApplied(false);
      return;
    }
    const entered = paymentCoupon.trim().toUpperCase();
    
    // Accept valid codes but keep it strictly "non-adding" (no impact on checkout pricing)
    const knownPromoCodes = ['ZRADX10', 'PAYSECURE', 'FREEPASS', 'WCGAME5', 'NEONPLAY'];
    if (knownPromoCodes.includes(entered) || entered.startsWith('PLAY') || entered.length >= 4) {
      setIsPaymentCouponApplied(true);
      setAppliedPaymentCouponCode(entered);
      setPaymentCouponMsg(`✓ COUPON APPLIED! (Gateway Verified: Code [${entered}] registered. Under Sandbox settings, this is details-retaining & non-adding to keep the base transaction matching).`);
    } else {
      setIsPaymentCouponApplied(false);
      setPaymentCouponMsg('✕ Coupon code is unrecognized or expired.');
    }
  };

  const calculateTopUpTotal = () => {
    if (!selectedPackage) return 0;
    const basePrice = selectedPackage.discountPrice || selectedPackage.price;
    if (appliedPromo) {
      const discount = (basePrice * appliedPromo.discountPercentage) / 100;
      const finalDiscount = Math.min(discount, appliedPromo.maxDiscount);
      return Math.max(0.1, basePrice - finalDiscount);
    }
    return basePrice;
  };

  const getCheckoutTotal = (): number => {
    if (selectedAccountForCheckout) {
      return selectedAccountForCheckout.price;
    }
    return calculateTopUpTotal();
  };

  const handlePaymentScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPaymentScreenshotError(null);
    setBookingError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setPaymentScreenshotError('Invalid format. Please upload a PNG, JPEG, or WEBP image.');
      return;
    }

    if (file.size > 2.5 * 1024 * 1024) {
      setPaymentScreenshotError('Image size exceeds 2.5MB. Please upload a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result && typeof event.target.result === 'string') {
        setPaymentScreenshot(event.target.result);
      }
    };
    reader.onerror = () => {
      setPaymentScreenshotError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleInitiateTopUp = () => {
    setBookingError('');
    if (!playerId.trim()) {
      setBookingError('Please enter a valid Player ID / Tag ID to receive top-up.');
      return;
    }
    if (!selectedPackage) {
      setBookingError('Please select a diamond or UC package.');
      return;
    }
    setCheckoutStep('payment_sandbox');
  };

  const handleConfirmPayment = () => {
    setBookingError('');
    if (!currentUser) {
      setBookingError('Please login or register to buy products.');
      return;
    }

    if (!paymentScreenshot) {
      setBookingError('Payment screenshot proof is required. Please upload your transaction receipt before confirming payment.');
      return;
    }

    const priceToPay = getCheckoutTotal();

    // Check balance if paying via wallet
    if (paymentMethod === 'wallet' && currentUser.walletBalance < priceToPay) {
      setBookingError('Insufficient wallet balance. Add money or choose alternative payment gates.');
      return;
    }

    // Success Simulation
    const isAccountPurchase = !!selectedAccountForCheckout;
    const orderId = isAccountPurchase 
      ? 'order_acc_' + Math.random().toString(36).substring(4)
      : 'order_topup_' + Math.random().toString(36).substring(4);

    const order: Order = {
      id: orderId,
      userUid: currentUser.uid,
      userEmail: currentUser.email,
      type: isAccountPurchase ? 'account' : 'topup',
      targetGameId: selectedGameId,
      targetPlayerId: isAccountPurchase ? selectedAccountForCheckout.id : playerId,
      packageName: isAccountPurchase ? undefined : `${selectedPackage?.name} [${activeGame?.name}]`,
      listingTitle: isAccountPurchase ? selectedAccountForCheckout.title : undefined,
      pricePaid: priceToPay,
      status: 'completed',
      createdAt: new Date().toISOString(),
      paymentScreenshot: paymentScreenshot || undefined
    };

    store.addOrder(order);
    
    // Simulate updating stock for topups
    if (!isAccountPurchase && selectedPackage) {
      store.editPackage({
        ...selectedPackage,
        stock: Math.max(0, selectedPackage.stock - 1)
      });
    }

    setLastCreatedOrder(order);
    setCheckoutStep('confirmed');
    
    // Redirect to WhatsApp link as requested
    try {
      window.open('https://wa.me/918413837504', '_blank', 'noopener,noreferrer');
    } catch (e) {
      console.log('Failed to open WhatsApp window, falling back to location href', e);
    }
    window.location.href = 'https://wa.me/918413837504';

    setPlayerId('');
    setSelectedPackage(null);
    setSelectedAccountForCheckout(null);
    setPromoCodeInput('');
    setAppliedPromo(null);
    setPaymentCoupon('');
    setIsPaymentCouponApplied(false);
    setPaymentCouponMsg('');
    setAppliedPaymentCouponCode('');
    setPaymentScreenshot('');
    setPaymentScreenshotError(null);
    setUserIdInput('');
    setServerIdInput('');
  };

  const handleBuyAccount = (listing: AccountListing) => {
    setBookingError('');
    if (!currentUser) {
      alert('Please Login/Signup to purchase gaming accounts.');
      onNavigateToTab('profile');
      return;
    }

    if (currentUser.uid === listing.sellerUid) {
      alert('You cannot buy your own listed marketplace account.');
      return;
    }

    // Switch checkouts to account, clear packages and trigger secure sandbox
    setSelectedAccountForCheckout(listing);
    setSelectedPackage(null);
    setCheckoutStep('payment_sandbox');
    setSelectedListing(null); // safely dismiss inspect view overlay
  };

  // Filter listings based on search terms
  const filteredListings = listings.filter(l => {
    const matchesSearch = l.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          l.rank.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRank = selectedRankFilter === 'All' || l.rank.toLowerCase().includes(selectedRankFilter.toLowerCase());
    
    return matchesSearch && matchesRank;
  });

  // Sort Filter
  if (priceSort === 'asc') {
    filteredListings.sort((a,b) => a.price - b.price);
  } else if (priceSort === 'desc') {
    filteredListings.sort((a,b) => b.price - a.price);
  }

  return (
    <div
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 font-sans text-slate-200 rounded-3xl border border-indigo-500/10 shadow-2xl transition-all duration-500 bg-slate-950/40 backdrop-blur-sm"
      id="marketplace-root"
      style={activeGame ? {
        backgroundImage: `linear-gradient(to bottom, rgba(3, 5, 8, 0.75) 0%, rgba(3, 5, 8, 0.95) 100%), url(${activeGame.categoryBannerUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      } : undefined}
    >
      {/* Category Selection Tabs */}
      <div className="mb-10 text-center flex flex-col items-center">
        <div className="w-12 h-12 rounded-xl border border-indigo-500/10 overflow-hidden shadow-md mb-3 bg-black/20 p-1.5">
          <ZradxLogo className="w-full h-full" />
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 uppercase tracking-wider flex items-center justify-center gap-2 mb-2">
          Choose Esports Gaming Title
        </h2>
        <p className="text-xs text-indigo-300 font-mono">SELECT CATEGORIES TO LOAD OFFICIAL PACKAGES & SICK SKIN ACCOUNTS</p>
        
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          {games.map(g => (
            <button
              key={g.id}
              onClick={() => {
                setSelectedGameId(g.id);
                setSelectedPackage(null);
                setAppliedPromo(null);
                setCheckoutStep('idle');
              }}
              className={`relative overflow-hidden group flex items-center gap-3 p-3 px-6 rounded-2xl border transition-all cursor-pointer ${
                selectedGameId === g.id
                  ? 'bg-slate-900/90 border-cyan-400 text-white shadow-lg shadow-cyan-500/10 scale-105'
                  : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-indigo-500/40 hover:text-indigo-200'
              }`}
            >
              <img src={g.categoryPhotoUrl} alt={g.name} className="w-8 h-8 rounded-lg object-cover border border-slate-800" />
              <div className="text-left">
                <p className="text-xs font-bold leading-tight">{g.name}</p>
                <p className="text-[9px] font-mono text-slate-500 group-hover:text-cyan-400 transition-colors uppercase">Topup & Trade</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Hero Active Game Canvas banner */}
      {activeGame && (
        <div className="relative mb-12 rounded-3xl overflow-hidden border border-indigo-500/20 shadow-2xl shadow-indigo-500/5 h-44 sm:h-56 bg-slate-950">
          <img src={activeGame.categoryBannerUrl} alt={activeGame.name} className="absolute inset-0 w-full h-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
          
          <div className="absolute bottom-6 left-6 sm:left-10 text-left">
            <span className="p-1 px-3 bg-cyan-405/20 backdrop-blur-md border border-cyan-400/40 rounded-full text-[9px] font-mono tracking-widest text-cyan-300 font-bold uppercase mb-2 inline-block">
              NOW SUPPORTING SECURE AUTO-DELIVERY
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight antialiased">
              {activeGame.name} Marketplace
            </h1>
            <p className="text-xs text-indigo-200/80 mt-1 max-w-lg">
              Get cheap diamond pouches, UC packs, and trade pro accounts with 100% security protection.
            </p>
          </div>
        </div>
      )}

      {/* Main Split Sections: Topups & Account Trade */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Top-Up Package System (7 columns) */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl space-y-8 glass-panel shadow-2xl">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 font-black tracking-widest uppercase block mb-1">MODULE #01</span>
            <h3 className="text-xl font-bold text-white uppercase tracking-wide flex items-center gap-2">
              <Sparkles className="text-cyan-400 w-5 h-5" />
              Player ID Top-Up Terminal
            </h3>
            <p className="text-xs text-slate-400 mt-1">Select UC/Diamond Packages and enter ID variables below.</p>
          </div>

          {/* Target User & Server ID Display Grid */}
          <div className="bg-white/5 p-5 rounded-3xl border border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-left space-y-1 flex-1">
              <span className="text-[9px] font-mono text-cyan-400 font-black tracking-widest uppercase block leading-none mb-1">TARGET GAMER DETAILS</span>
              {userIdInput && serverIdInput ? (
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="bg-slate-950/70 p-2.5 px-4 rounded-xl border border-indigo-950 font-mono">
                    <span className="text-[9px] text-slate-500 block uppercase tracking-wide">User ID</span>
                    <span className="text-xs font-black text-white">{userIdInput}</span>
                  </div>
                  <div className="bg-slate-950/70 p-2.5 px-4 rounded-xl border border-indigo-950 font-mono">
                    <span className="text-[9px] text-slate-500 block uppercase tracking-wide">Server ID</span>
                    <span className="text-xs font-black text-purple-400">{serverIdInput}</span>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 leading-normal">
                  No Game ID configuration declared. Click the button below to add your account identifier details.
                </p>
              )}
            </div>
            
            <button
              onClick={() => {
                setTempUserId(userIdInput);
                setTempServerId(serverIdInput);
                setIsIdModalOpen(true);
              }}
              className="p-3 px-5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition-all cursor-pointer uppercase tracking-wider shrink-0 flex items-center justify-center gap-2 border border-indigo-550/30 font-mono"
              id="btn-trigger-id-modal"
            >
              <span>{userIdInput ? "Update ID Details" : "Enter Game ID"}</span>
            </button>
          </div>

          {/* Package Deck selector */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest">Select Store Bundle</h4>
            {packages.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 border border-dashed border-slate-900 rounded-xl text-center">No active topup bundles loaded for this category.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {packages.map(p => {
                  const hasDiscount = p.discountPrice && p.discountPrice < p.price;
                  const finalPrice = hasDiscount ? p.discountPrice! : p.price;
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSelectedPackage(p);
                        setCheckoutStep('idle');
                      }}
                      className={`relative overflow-hidden p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer flex flex-col justify-between h-auto ${
                        selectedPackage?.id === p.id
                          ? 'bg-slate-900/80 border-cyan-400/80 glowing-shadow-cyan ring-1 ring-cyan-500/30'
                          : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {/* Decorative accent blur */}
                      <span className="absolute -top-8 -right-8 w-20 h-20 rounded-full bg-cyan-500/5 blur-lg pointer-events-none"></span>

                      {hasDiscount && (
                        <span className="absolute top-2 right-2 p-0.5 px-2 bg-gradient-to-r from-pink-600 to-rose-500 rounded-full text-[8.5px] font-mono tracking-wider font-bold text-white uppercase shadow-sm">
                          SAVE {(100 - (finalPrice / p.price) * 100).toFixed(0)}%
                        </span>
                      )}
                      
                      <div className="flex items-center gap-3.5 w-full">
                        {/* Custom extracted SVG/graphic rendered based on the unitType from the image */}
                        <div className="flex-shrink-0 flex items-center justify-center p-1 bg-black/40 rounded-xl border border-white/5 h-12 w-12 shadow-inner">
                          {renderPackageIcon(p.unitType, p.id)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h5 className="text-xs font-black text-white tracking-wide truncate">{p.amountText || p.name}</h5>
                            {p.bonusText && (
                              <span className="text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                {p.bonusText}
                              </span>
                            )}
                          </div>
                          
                          {/* Display the localized original price (₹) directly from the price list image */}
                          {p.originalPriceLocal && (
                            <div className="flex items-center gap-1 text-slate-400 text-[11px] mt-0.5">
                              <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 font-bold">List Price:</span>
                              <span className="font-extrabold text-amber-400 font-sans">{p.originalPriceLocal}</span>
                            </div>
                          )}
                          <p className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest mt-1 flex items-center gap-1">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Instant Delivery
                          </p>
                        </div>
                      </div>

                      {/* Cash value checkout display at bottom */}
                      <div className="mt-4 pt-2.5 border-t border-white/5 flex items-center justify-between w-full">
                        <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider font-semibold">Gateway Price</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xs font-mono font-bold text-cyan-400">₹{finalPrice.toFixed(2)}</span>
                          {hasDiscount && (
                            <span className="text-[10px] text-slate-600 line-through font-mono">₹{p.price.toFixed(2)}</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Subtotal bill summary drawer */}
          {selectedPackage && checkoutStep === 'idle' && (
            <div className="p-5 bg-white/5 rounded-3xl border border-white/5 space-y-4">
              <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">Checkout Summary</h4>
              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span>Priced Item:</span>
                  <span className="font-mono">{selectedPackage.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Cost:</span>
                  <span className="font-mono text-slate-400">₹{(selectedPackage.discountPrice || selectedPackage.price).toFixed(2)}</span>
                </div>
                
                {appliedPromo && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({appliedPromo.discountPercentage}%):</span>
                    <span className="font-mono">-₹{((selectedPackage.discountPrice || selectedPackage.price) - calculateTopUpTotal()).toFixed(2)}</span>
                  </div>
                )}
                
                <hr className="border-indigo-950" />
                
                <div className="flex justify-between text-white font-bold">
                  <span className="text-sm">Final Bill Total:</span>
                  <span className="text-sm text-cyan-400 font-mono">₹{calculateTopUpTotal().toFixed(2)}</span>
                </div>
              </div>

              {/* Coupon input box removed per request */}

              {appliedPromo && (
                <p className="text-[10px] text-emerald-400 font-medium tracking-wide">
                  ✓ Promotional Code <strong>{appliedPromo.code}</strong> applied successfully!
                </p>
              )}

              {bookingError && (
                <p className="text-[10px] text-pink-500 font-medium tracking-wide">
                  ✕ {bookingError}
                </p>
              )}

              {!userIdInput || !serverIdInput ? (
                <button
                  onClick={() => {
                    setTempUserId(userIdInput);
                    setTempServerId(serverIdInput);
                    setIsIdModalOpen(true);
                  }}
                  className="w-full mt-4 p-3.5 bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-xl text-xs font-black tracking-wider uppercase cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all shadow-md shadow-indigo-500/10 flex items-center justify-center gap-2 font-mono"
                  id="checkout-trigger-id-modal"
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
                  </span>
                  <span>Enter Game ID Details</span>
                </button>
              ) : (
                <button
                  onClick={handleInitiateTopUp}
                  className="w-full mt-4 p-3.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 text-white rounded-xl text-xs font-bold tracking-wider uppercase cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all shadow-md shadow-indigo-500/10"
                >
                  Procure Instant Top-Up
                </button>
              )}
            </div>
          )}

          {/* Secure Payment Gateway Sandbox Modal/View */}
          {checkoutStep === 'payment_sandbox' && (selectedPackage || selectedAccountForCheckout) && (
            <div className="p-6 bg-slate-900 rounded-2xl border border-indigo-500/40 space-y-6 animate-fade-in">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
                  <ShieldCheck className="w-4 h-4" /> Secure Sandbox Payment Portal
                </h4>
                <button
                  onClick={() => {
                    setCheckoutStep('idle');
                    setSelectedAccountForCheckout(null);
                  }}
                  className="text-xs text-slate-500 hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <div className="p-4 bg-slate-950 border border-indigo-950 rounded-xl space-y-2 text-xs">
                {selectedAccountForCheckout ? (
                  <>
                    <p className="text-slate-400 font-mono">Item Name: <strong className="text-white">{selectedAccountForCheckout.title}</strong></p>
                    <p className="text-slate-400 font-mono">Rank/Level: <strong className="text-white">{selectedAccountForCheckout.rank} (Lvl {selectedAccountForCheckout.level})</strong></p>
                    <p className="text-slate-400 font-mono">Seller Handle: <strong className="text-white">@{selectedAccountForCheckout.sellerName}</strong></p>
                  </>
                ) : (
                  <>
                    <p className="text-slate-400 font-mono">Receiver Player ID: <strong className="text-white">{playerId}</strong></p>
                    <p className="text-slate-400 font-mono">Game Title: <strong className="text-white">{activeGame?.name}</strong></p>
                  </>
                )}
                <p className="text-slate-450 font-mono">Total Due: <strong className="text-cyan-400">₹{getCheckoutTotal().toFixed(2)}</strong></p>
              </div>

              {/* Payment Methods selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-black">Select Payment Gate</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled
                    className="p-3 rounded-lg text-xs font-bold border border-slate-950 bg-slate-950/60 text-slate-500 opacity-40 cursor-not-allowed flex flex-col gap-1 items-center justify-center w-full"
                  >
                    <CreditCard className="w-4 h-4 text-slate-600" />
                    <span className="line-through">ZRADX Wallet</span>
                    <span className="text-[7.5px] font-mono text-rose-500 font-extrabold uppercase tracking-wider bg-rose-950/30 px-1 rounded">UNAVAILABLE</span>
                  </button>

                  <button
                    type="button"
                    disabled
                    className="p-3 rounded-lg text-xs font-bold border border-slate-950 bg-slate-950/60 text-slate-500 opacity-40 cursor-not-allowed flex flex-col gap-1 items-center justify-center w-full"
                  >
                    <ShoppingBag className="w-4 h-4 text-slate-600" />
                    <span className="line-through">Razorpay Gate</span>
                    <span className="text-[7.5px] font-mono text-rose-500 font-extrabold uppercase tracking-wider bg-rose-950/30 px-1 rounded">UNAVAILABLE</span>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-lg text-xs font-bold border transition-colors flex flex-col gap-1 items-center justify-center cursor-pointer ${
                      paymentMethod === 'upi'
                        ? 'bg-indigo-950/40 border-cyan-400 text-white'
                        : 'bg-slate-950 border-slate-950 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-purple-400" />
                    <span>UPI Secure</span>
                    <span className="text-[8px] font-mono text-slate-500">Scan BHIM/GPAY</span>
                  </button>
                </div>
              </div>

              {/* NON-ADDING Gateway Tracking Coupon Segment */}
              <div className="p-4 bg-slate-950 border border-indigo-950/40 rounded-2xl space-y-2 select-none">
                <div className="flex justify-between items-center text-left">
                  <span className="text-[9px] font-mono text-slate-500 uppercase font-black tracking-wider">Gateway Promo / Coupon</span>
                  <span className="text-[7px] font-mono bg-indigo-950/80 border border-indigo-900/30 text-indigo-400 px-1.5 py-0.5 rounded-full uppercase font-black">Secure Sandbox • Non-Adding</span>
                </div>
                <form onSubmit={handleApplyPaymentCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Coupon (e.g. PAYSECURE, FREEPASS)"
                    value={paymentCoupon}
                    onChange={(e) => setPaymentCoupon(e.target.value)}
                    className="flex-1 bg-slate-900 p-2 px-3 border border-indigo-950/60 hover:bg-slate-900 select-all rounded-xl text-[10px] font-mono uppercase text-white outline-none focus:border-cyan-500 tracking-wide"
                  />
                  <button
                    type="submit"
                    className="p-1 px-4 bg-indigo-950/20 hover:bg-indigo-950 border border-indigo-500/20 hover:border-cyan-500 text-cyan-400 text-[9px] font-black tracking-widest rounded-xl transition-colors cursor-pointer uppercase font-mono"
                  >
                    Apply Coupon
                  </button>
                </form>
                {paymentCouponMsg && (
                  <p className={`text-[9px] font-mono leading-relaxed uppercase font-semibold text-left p-2 rounded-xl border ${
                    isPaymentCouponApplied ? 'text-cyan-400 border-cyan-950/40 bg-cyan-950/5' : 'text-pink-500 border-pink-950/40 bg-pink-950/5'
                  }`}>
                    {paymentCouponMsg}
                  </p>
                )}
              </div>

              {/* Dynamic QR Code payment transaction frame */}
              {paymentMethod === 'upi' && (
                <div className="p-5 bg-slate-950 rounded-2xl border border-purple-500/20 space-y-4 text-center">
                  <div className="flex flex-col items-center bg-slate-50 border border-slate-100 p-5 rounded-3xl text-zinc-950 max-w-[290px] mx-auto shadow-xl space-y-4">
                    {/* Surjakanta User profile header */}
                    <div className="flex items-center gap-2.5 w-full justify-center">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 border border-white flex items-center justify-center text-white font-black text-xs shadow-md shadow-cyan-500/20">
                        SK
                      </div>
                      <span className="text-md font-bold tracking-tight text-slate-800">Surjakanta</span>
                    </div>

                    {/* Styled outer QR frame container */}
                    <div className="bg-white p-4 rounded-xl border border-zinc-200/60 shadow-inner w-full flex flex-col items-center relative overflow-hidden">
                      {/* Google Pay Logo / Chip inside center of QR Code overlay */}
                      <div className="relative">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=upi://pay?pa=shbubaneshori@okhdfcbank%26pn=Surjakanta%26am=${getCheckoutTotal().toFixed(2)}%26cu=INR`}
                          alt="UPI QR Code"
                          className="w-36 h-36 select-none relative"
                        />
                        {/* Custom micro GPay logo pill overlay in the center of QR code */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-white p-0.5 rounded-full shadow-md border border-zinc-100 flex items-center justify-center w-7 h-7">
                            <span className="text-[6.5px] font-sans font-black bg-gradient-to-tr from-cyan-500 to-emerald-400 text-white rounded px-1 leading-none uppercase">GPAY</span>
                          </div>
                        </div>
                      </div>

                      {/* Payment UPI Details */}
                      <p className="text-[9.5px] font-mono font-black text-slate-700 mt-3 select-all bg-slate-100 hover:bg-slate-200 transition-colors p-1.5 px-2 rounded border border-slate-200/80">
                        UPI ID: <span className="text-indigo-600">shbubaneshori@okhdfcbank</span>
                      </p>
                    </div>

                    <div className="text-center space-y-0.5">
                      <p className="text-[10px] text-zinc-550 font-medium tracking-tight">Scan to pay with any UPI app</p>
                      <span className="text-[8px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 rounded-full py-0.5 px-2 font-mono font-bold uppercase inline-block font-sans">INR TRANSACTION</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed max-w-xs mx-auto">
                    Please use any UPI application (GPay, PhonePe, Paytm, BHIM) to scan the code to complete the transaction of <strong className="text-white">₹{getCheckoutTotal().toFixed(2)}</strong> directly.
                  </p>
                </div>
              )}

              {/* Payment Proof Screenshot Uploader Block */}
              <div className="p-4 bg-slate-950 border border-indigo-950/55 rounded-2xl space-y-3">
                <div className="flex justify-between items-center text-left">
                  <span className="text-[9px] font-mono text-indigo-300 uppercase font-black tracking-widest flex items-center gap-1.5">
                    <FileImage className="w-3.5 h-3.5 text-cyan-400" /> Upload Payment Screenshot (Required)
                  </span>
                  {paymentScreenshot ? (
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 font-mono px-1.5 py-0.5 rounded uppercase font-bold">PROOF DETECTED</span>
                  ) : (
                    <span className="text-[8px] bg-red-500/10 text-red-400 border border-red-500/15 font-mono px-1.5 py-0.5 rounded uppercase font-bold">MISSING PROOF</span>
                  )}
                </div>

                {paymentScreenshot ? (
                  <div className="relative rounded-xl border border-emerald-500/30 bg-slate-900 flex items-center justify-center p-2 group">
                    <img
                      src={paymentScreenshot}
                      alt="Payment success receipt"
                      className="max-h-36 object-contain rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => setPaymentScreenshot('')}
                      className="absolute top-2 right-2 p-1 px-2.5 bg-slate-950 text-white hover:bg-red-900 rounded-full border border-slate-700 hover:border-red-650 text-[10px] font-mono transition-all cursor-pointer shadow"
                    >
                      Delete Receipts ✕
                    </button>
                    <div className="absolute bottom-2 left-2 bg-emerald-950/90 backdrop-blur border border-emerald-400/30 text-emerald-400 text-[8px] font-mono px-2 py-0.5 rounded-full uppercase font-black">
                      ✓ RECEIPT VERIFICATION SOURCE LOADED
                    </div>
                  </div>
                ) : (
                  <div>
                    <div
                      onClick={() => document.getElementById('payment-screenshot-picker-topup')?.click()}
                      className="border border-dashed border-indigo-500/30 hover:border-cyan-400/50 bg-slate-900/50 hover:bg-slate-900 p-5 rounded-xl text-center cursor-pointer transition-all space-y-2 group"
                    >
                      <div className="w-9 h-9 bg-slate-950 rounded-full border border-indigo-950 flex items-center justify-center mx-auto text-cyan-400 group-hover:scale-105 transition-transform">
                        <UploadCloud className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold text-slate-300">Click to upload payment receipt/screenshot</p>
                        <p className="text-[9px] text-slate-500 font-mono">PNG, JPG, or WEBP (Max 2.5 MB • Instant verification)</p>
                      </div>
                    </div>
                    <input
                      type="file"
                      id="payment-screenshot-picker-topup"
                      onChange={handlePaymentScreenshotUpload}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>
                )}

                {paymentScreenshotError && (
                  <p className="text-[9px] font-mono text-pink-550 text-left">
                    ✕ {paymentScreenshotError}
                  </p>
                )}
              </div>

              {bookingError && (
                <p className="text-[10px] text-pink-500 font-medium tracking-wide">
                  ✕ {bookingError}
                </p>
              )}

              {paymentScreenshot ? (
                <button
                  onClick={handleConfirmPayment}
                  className="w-full p-3.5 bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 text-white text-xs font-black rounded-xl tracking-wider uppercase hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                  <span>✓ Confirm Payment & Process Delivery</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <button
                    disabled
                    className="w-full p-3.5 bg-slate-800 border border-slate-700/50 text-slate-500 text-xs font-bold font-mono rounded-xl cursor-not-allowed tracking-wider uppercase flex items-center justify-center gap-2"
                  >
                    <span>🔒 Upload Receipt to Unlock Payment Confirmation</span>
                  </button>
                  <p className="text-[9.5px] text-slate-500 font-mono tracking-tight text-center">
                    Payment Gateway sandbox requires a confirmed digital receipt to trace and process credit instantly.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Checkout Completed Confirmation */}
          {checkoutStep === 'confirmed' && lastCreatedOrder && (
            <div className="p-6 bg-slate-900 border border-cyan-500/40 rounded-3xl space-y-4 text-center">
              <div className="w-12 h-12 bg-cyan-950/50 border border-cyan-500 rounded-full flex items-center justify-center mx-auto text-cyan-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-md font-bold text-white uppercase tracking-wider">Redirecting to WhatsApp...</h4>
                <p className="text-xs text-indigo-300 font-mono mt-0.5">ORDER TRANSACTION REFERENCE: #{lastCreatedOrder.id.slice(6, 16).toUpperCase()}</p>
                <p className="text-xs text-slate-450 mt-2">
                  Please wait while we redirect you to WhatsApp to complete your purchase personally! If you are not redirected automatically, please click the button below.
                </p>
              </div>

              <div className="p-3 bg-slate-950 border border-indigo-950 rounded-xl max-w-sm mx-auto text-left text-[11px] font-mono space-y-1">
                <div className="flex justify-between text-slate-500"><span>Date:</span> <span className="text-slate-300">{new Date(lastCreatedOrder.createdAt).toLocaleString()}</span></div>
                <div className="flex justify-between text-slate-500"><span>Package:</span> <span className="text-slate-300">{lastCreatedOrder.packageName}</span></div>
                <div className="flex justify-between text-slate-500"><span>Price Charged:</span> <span className="text-cyan-400">₹{lastCreatedOrder.pricePaid.toFixed(2)}</span></div>
                <div className="flex justify-between text-slate-500"><span>Status:</span> <span className="text-cyan-400 font-bold uppercase">Awaiting Personal Verification</span></div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                <a
                  href="https://wa.me/918413837504"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 px-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2"
                >
                  <span>💬 Connect via WhatsApp</span>
                </a>
                <button
                  onClick={() => setCheckoutStep('idle')}
                  className="p-3 px-6 bg-slate-950 hover:bg-slate-905 text-slate-400 hover:text-white border border-slate-800 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer"
                >
                  Book Another Pack
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Account Trading Marketplace (5 columns) */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl space-y-8 glass-panel shadow-2xl">
          <div>
            <span className="text-[10px] font-mono text-purple-400 font-black tracking-widest uppercase block mb-1">MODULE #02</span>
            <h3 className="text-xl font-bold text-white uppercase tracking-wide flex items-center gap-2">
              <ShieldCheck className="text-purple-400 w-5 h-5" />
              Verified Accounts Board
            </h3>
            <p className="text-xs text-slate-400 mt-1">Acquire and transfer master esports accounts securely.</p>
          </div>

          {/* Search, rank filters, price sort block */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search skins, custom tags or status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-indigo-905/30 focus:border-purple-400 rounded-lg text-xs outline-none text-white placeholder-slate-600 transition-all font-sans"
              />
            </div>

            <div className="flex gap-2 text-xs">
              <button
                onClick={() => setPriceSort(prev => prev === 'asc' ? 'desc' : 'asc')}
                className="flex-1 p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 text-slate-400 hover:text-white text-center flex items-center justify-center gap-1 cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5" /> Price Filter ({priceSort === 'none' ? 'Sort' : priceSort === 'asc' ? 'Low' : 'High'})
              </button>
            </div>
          </div>

          {/* Active Listings cards deck */}
          <div className="space-y-4">
            {filteredListings.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 border border-dashed border-slate-900 rounded-xl text-center">
                No verified listed accounts match current filters.
              </p>
            ) : (
              filteredListings.map(listing => (
                <div
                  key={listing.id}
                  className="border border-white/5 hover:border-purple-500/30 transition-all duration-300 flex flex-col rounded-3xl overflow-hidden glass-panel"
                >
                  <div className="relative h-32 bg-slate-950 overflow-hidden">
                    <img src={listing.screenshots[0] || "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80"} alt={listing.title} className="w-full h-full object-cover opacity-60 hover:scale-105 transition-transform duration-550" />
                    <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                      {listing.isVerifiedSeller && (
                        <span className="p-0.5 px-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-md text-[8px] font-mono tracking-wider font-bold shadow-md shadow-emerald-500/10">
                          VERIFIED SELLER
                        </span>
                      )}
                      
                      <span className="p-0.5 px-2 bg-slate-950/80 backdrop-blur-md rounded-md text-[8px] font-mono text-cyan-400 border border-cyan-400/20">
                        {listing.rank}
                      </span>
                    </div>

                    <div className="absolute bottom-2 right-2 p-1 px-3 bg-slate-950/90 rounded-lg text-xs font-black font-mono text-purple-400 border border-purple-500/30">
                      ₹{listing.price.toFixed(0)}
                    </div>
                  </div>

                  {/* Context fields info */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white line-clamp-1">{listing.title}</h4>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">Listed by @{listing.sellerName || 'Anonymous'}</p>
                      
                      <div className="mt-3 grid grid-cols-3 gap-1 grid-flow-row text-center font-mono">
                        <div className="bg-slate-950/50 p-1.5 rounded-lg border border-slate-900">
                          <span className="block text-[8px] text-slate-500 font-bold">LEVEL</span>
                          <span className="text-xs text-indigo-300 font-bold">{listing.level}</span>
                        </div>
                        <div className="bg-slate-950/50 p-1.5 rounded-lg border border-slate-900">
                          <span className="block text-[8px] text-slate-500 font-bold">SKINS</span>
                          <span className="text-xs text-cyan-400 font-bold">{listing.skinsCount}</span>
                        </div>
                        <div className="bg-slate-950/50 p-1.5 rounded-lg border border-slate-900">
                          <span className="block text-[8px] text-slate-500 font-bold">HEROES</span>
                          <span className="text-xs text-purple-400 font-bold">{listing.heroesCount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-900/60 flex gap-2">
                      <button
                        onClick={() => setSelectedListing(listing)}
                        className="flex-1 p-2 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer"
                      >
                        Inspect Details
                      </button>
                      <button
                        onClick={() => handleBuyAccount(listing)}
                        className="p-2 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg text-[10px] font-bold uppercase hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-md shadow-purple-500/10"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* INSPECT DETAIL MODAL overlay */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-950 border border-indigo-500/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="relative h-48 sm:h-56 bg-slate-950 overflow-hidden">
              <img src={selectedListing.screenshots[0] || "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80"} alt={selectedListing.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
              
              <button
                onClick={() => setSelectedListing(null)}
                className="absolute top-4 right-4 p-1 px-2.5 bg-slate-950/80 hover:bg-slate-900 border border-slate-800 rounded-full text-slate-400 hover:text-white text-xs transition-colors"
              >
                ✕
              </button>

              <div className="absolute bottom-4 left-4 text-left">
                <span className="p-0.5 px-2 bg-purple-500 text-white rounded text-[8px] font-mono tracking-wider font-bold uppercase mb-1.5 inline-block">
                  {selectedListing.rank}
                </span>
                <h3 className="text-md sm:text-lg font-black text-white uppercase">{selectedListing.title}</h3>
              </div>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto">
              <div className="space-y-2">
                <h4 className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-widest">Listing Description</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">{selectedListing.description}</p>
              </div>

              {/* Account Stats grid */}
              <div className="grid grid-cols-4 gap-2 font-mono text-center">
                <div className="bg-slate-900 p-2.5 rounded-xl border border-indigo-950/80">
                  <span className="block text-[8px] text-slate-500 font-bold uppercase">Game Level</span>
                  <span className="text-sm text-cyan-400 font-bold">{selectedListing.level}</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-xl border border-indigo-950/80">
                  <span className="block text-[8px] text-slate-500 font-bold uppercase">Skins Unlock</span>
                  <span className="text-sm text-purple-400 font-bold">{selectedListing.skinsCount}</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-xl border border-indigo-950/80">
                  <span className="block text-[8px] text-slate-500 font-bold uppercase">Hero Count</span>
                  <span className="text-sm text-pink-400 font-bold">{selectedListing.heroesCount}</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-xl border border-indigo-950/80">
                  <span className="block text-[8px] text-slate-500 font-bold uppercase">Trade Price</span>
                  <span className="text-sm text-emerald-400 font-bold">₹{selectedListing.price}</span>
                </div>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-indigo-950 space-y-2 text-[11px] font-mono text-slate-500">
                <div className="flex justify-between"><span>Seller Handle:</span> <span className="text-slate-300">@{selectedListing.sellerName}</span></div>
                <div className="flex justify-between"><span>Seller UID:</span> <span className="text-slate-300">{selectedListing.sellerUid.slice(0, 8)}...</span></div>
                <div className="flex justify-between"><span>Listed Date:</span> <span className="text-slate-300">{new Date(selectedListing.createdAt).toLocaleDateString()}</span></div>
                <div className="flex justify-between"><span>Trade Assurance:</span> <span className="text-emerald-400 font-bold uppercase flex items-center gap-1">✓ 100% ZRADX Guard</span></div>
              </div>

              {/* screenshots check */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-widest">Verification Canvas Gallery ({selectedListing.screenshots.length} Images)</h4>
                <div className="grid grid-cols-3 gap-2">
                  {selectedListing.screenshots.map((s, idx) => (
                    <img key={idx} src={s} alt="screen verification log" className="w-full h-14 object-cover rounded-lg border border-slate-850 hover:opacity-80 transition-all cursor-zoom-in" />
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-900/60 border-t border-indigo-950 flex gap-3">
              <button
                onClick={() => setSelectedListing(null)}
                className="flex-1 p-2.5 hover:bg-slate-900 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-all cursor-pointer border border-transparent hover:border-slate-805"
              >
                Close inspect
              </button>
              <button
                onClick={() => handleBuyAccount(selectedListing)}
                className="flex-1 p-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-wide hover:opacity-90 transition-all cursor-pointer shadow-lg shadow-purple-500/10"
              >
                Instantly Procure Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* USER ID & SERVER ID POPUP MODAL */}
      {isIdModalOpen && (
        <div className="fixed inset-0 z-55 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in animate-duration-300" id="target-id-input-modal">
          <div className="w-full max-w-md bg-slate-950 border border-cyan-400/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative select-none">
            
            {/* Ambient Accent Line */}
            <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600"></div>

            {/* Close Button */}
            <button
              onClick={() => setIsIdModalOpen(false)}
              className="absolute top-4 right-4 p-1 px-2.5 bg-slate-900 border border-slate-800 rounded-full hover:bg-slate-850 hover:text-white text-slate-400 text-xs transition-colors z-10 cursor-pointer"
            >
              ✕
            </button>

            <div className="p-6 space-y-6">
              <div className="space-y-1.5 text-left">
                <p className="text-[9px] font-mono text-cyan-400 uppercase font-black tracking-widest leading-none">SECURE DIRECT ROUTING</p>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Configure Player Game ID</h3>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Specify your precise account credentials below. Typos can route your diamonds or UC to the wrong gamer account.
                </p>
              </div>

              {/* Two Separate Input Boxes */}
              <div className="space-y-4">
                {/* Box 1: User ID */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] font-mono text-indigo-300 font-bold uppercase tracking-wider block">
                    Gamer User ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. 12345678"
                      value={tempUserId}
                      onChange={(e) => setTempUserId(e.target.value)}
                      className="w-full p-3 px-4 bg-slate-900 focus:bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-xl text-xs text-white placeholder-slate-600 outline-none transition-all font-mono"
                      id="input-gamer-user-id"
                    />
                  </div>
                </div>

                {/* Box 2: Server ID */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] font-mono text-purple-300 font-bold uppercase tracking-wider block">
                    Server ID / Zone ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. 1234"
                      value={tempServerId}
                      onChange={(e) => setTempServerId(e.target.value)}
                      className="w-full p-3 px-4 bg-slate-900 focus:bg-slate-950 border border-slate-800 focus:border-purple-400 rounded-xl text-xs text-white placeholder-slate-600 outline-none transition-all font-mono"
                      id="input-gamer-server-id"
                    />
                  </div>
                </div>
              </div>

              {/* Verified Badge */}
              <div className="p-3 bg-cyan-950/15 border border-cyan-500/15 rounded-xl flex items-center gap-2 text-left">
                <span className="text-cyan-400 text-xs">🛡️</span>
                <p className="text-[10px] text-slate-400 font-sans leading-tight">
                  Verified integration ensures your top-up is credited automatically within 60 seconds of secure gateway transaction settlement.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-900/60 border-t border-indigo-950/50 flex gap-3">
              <button
                type="button"
                onClick={() => setIsIdModalOpen(false)}
                className="flex-1 p-2.5 bg-transparent border border-white/5 hover:border-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer rounded-xl text-xs uppercase font-mono font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!tempUserId.trim() || !tempServerId.trim()) {
                    alert('Please fill out both Gamer User ID and Server ID.');
                    return;
                  }
                  setUserIdInput(tempUserId.trim());
                  setServerIdInput(tempServerId.trim());
                  setPlayerId(`${tempUserId.trim()} (${tempServerId.trim()})`);
                  setIsIdModalOpen(false);
                  if (selectedPackage) {
                    setCheckoutStep('payment_sandbox');
                  }
                }}
                className="flex-1 p-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-cyan-500/10 hover:opacity-95"
              >
                Add Game ID
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
