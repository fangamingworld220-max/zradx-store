/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, ShieldCheck, CreditCard, History, PlusCircle, Sparkles, Trophy, MessageCircle, Gift, Award, HelpCircle, Cpu, Upload, X, Image } from 'lucide-react';
import { store } from '../lib/firebase';
import { UserProfile, Order, WalletTransaction, AccountListing, Game } from '../types';

interface UserDashboardProps {
  currentUser: UserProfile | null;
  onNavigateToTab: (tab: string) => void;
}

export default function UserDashboard({ currentUser, onNavigateToTab }: UserDashboardProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [myListings, setMyListings] = useState<AccountListing[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [screenshotBase64, setScreenshotBase64] = useState<string>('');
  const [listingFileError, setListingFileError] = useState<string | null>(null);

  // Add Money states
  const [addAmountInput, setAddAmountInput] = useState('');
  const [depositSuccessMsg, setDepositSuccessMsg] = useState('');
  const [showQRSandbox, setShowQRSandbox] = useState(false);

  // Listing creation form state
  const [sellForm, setSellForm] = useState({
    gameId: 'mlbb',
    title: '',
    description: '',
    level: 50,
    skinsCount: 20,
    heroesCount: 30,
    rank: 'Epic V',
    price: 50,
  });
  const [formSuccessMsg, setFormSuccessMsg] = useState('');
  const [formErrorMsg, setFormErrorMsg] = useState('');

  // Order Tracking System
  const [trackingOrderIdInput, setTrackingOrderIdInput] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<any | null>(null);
  const [trackingLogs, setTrackingLogs] = useState<string[]>([]);
  const [trackingSearchAttempted, setTrackingSearchAttempted] = useState(false);
  const [copiedReferral, setCopiedReferral] = useState(false);

  const handleTrackOrder = (orderId: string) => {
    setTrackingSearchAttempted(true);
    const searchId = orderId.replace('#', '').trim();
    if (!searchId) {
      setTrackedOrder(null);
      return;
    }
    const found = store.getOrders().find(o => o.id.toLowerCase().includes(searchId.toLowerCase()));
    if (found) {
      setTrackedOrder(found);
      const logs = [
        `[${new Date().toLocaleTimeString()}] CONNECTING SECURE AUTO-DELIVERY DISPATCH API...`,
        `[${new Date().toLocaleTimeString()}] CHECKING ORDER REFERENCE: #${found.id.toUpperCase()}`,
        `[${new Date().toLocaleTimeString()}] GATEWAY CHECK: PAYMENT VERIFIED FOR ₹${found.pricePaid.toFixed(2)}`,
        `[${new Date().toLocaleTimeString()}] TARGET PACKAGE: ${found.packageName || found.listingTitle}`,
      ];
      if (found.status === 'completed') {
        logs.push(
          `[${new Date().toLocaleTimeString()}] MATCHING TARGET PLAYER NICKNAME...`,
          `[${new Date().toLocaleTimeString()}] AUTO-DELIVERY DISPATCHED SUCCESSFULLY TO IN-GAME ACCOUNT ID: ${found.targetPlayerId || 'N/A'}`,
          `[${new Date().toLocaleTimeString()}] COMPLETE - IN-GAME BALANCE CREDITED`
        );
      } else if (found.status === 'pending') {
        logs.push(
          `[${new Date().toLocaleTimeString()}] ESCROW DETECTED - WAITING FOR ARBITRATION AUDIT`,
          `[${new Date().toLocaleTimeString()}] LISTING AWAITING TRANSFER CREDENTIAL REVENUE DECK RELEASE BY MANAGER`
        );
      } else {
        logs.push(
          `[${new Date().toLocaleTimeString()}] ROLLBACK STATUS: REFUNDED`,
          `[${new Date().toLocaleTimeString()}] RETURN VALUE RE-CREDITED TO CLIENT BALANCE: ₹${found.pricePaid.toFixed(2)}`
        );
      }
      setTrackingLogs(logs);
    } else {
      setTrackedOrder(null);
    }
  };

  const handleCopyCode = () => {
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2000);
  };

  useEffect(() => {
    if (!currentUser) return;

    const loadUserData = () => {
      const allOrders = store.getOrders().filter(o => o.userUid === currentUser.uid);
      setOrders(allOrders);

      const allTxs = store.getWalletTransactions(currentUser.uid);
      setTransactions(allTxs);

      const allListings = store.getListings().filter(l => l.sellerUid === currentUser.uid);
      setMyListings(allListings);

      setGames(store.getGames());
    };

    loadUserData();
    const unsubscribe = store.subscribe(loadUserData);
    return () => unsubscribe();
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="w-full max-w-lg mx-auto py-16 px-6 text-center text-slate-400 space-y-4 font-sans">
        <User className="w-16 h-16 mx-auto text-indigo-500 opacity-60 animate-pulse" />
        <h3 className="text-xl font-bold text-white uppercase tracking-wider">Access Restrained</h3>
        <p className="text-xs">You must log in to view customized balances, wallet transactions, order lists, and create listings.</p>
        <button
          onClick={() => onNavigateToTab('profile')}
          className="p-2.5 px-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold rounded-xl text-xs uppercase hover:scale-105 transition-all cursor-pointer shadow-indigo-500/10"
        >
          Go to Sign-In Portal
        </button>
      </div>
    );
  }

  const handleDepositAmount = (amount: number) => {
    store.addWalletBalance(currentUser.uid, amount);
    setDepositSuccessMsg(`Successfully credited ₹${amount.toFixed(2)} directly into your ZRADX Wallet balance!`);
    setShowQRSandbox(false);
    setTimeout(() => setDepositSuccessMsg(''), 4000);
  };

  const submitDepositManual = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(addAmountInput);
    if (isNaN(parsed) || parsed <= 0) {
      alert('Please select a positive deposit cash value.');
      return;
    }
    handleDepositAmount(parsed);
    setAddAmountInput('');
  };

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setListingFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setListingFileError('Invalid file format. Upload PNG, JPEG, or WEBP.');
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setListingFileError('Image too large (under 1.5 MB) for local database storage.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result && typeof event.target.result === 'string') {
        setScreenshotBase64(event.target.result);
      }
    };
    reader.onerror = () => {
      setListingFileError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrorMsg('');
    setFormSuccessMsg('');

    if (!sellForm.title.trim()) {
      setFormErrorMsg('A descriptive account listing title is required.');
      return;
    }
    if (sellForm.price <= 0) {
      setFormErrorMsg('Price must be greater than 0.');
      return;
    }

    const listingId = 'acc_user_' + Math.random().toString(36).substring(4);
    const mockImagePlaceholder = sellForm.gameId === 'mlbb'
      ? 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80'
      : sellForm.gameId === 'coc'
      ? 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80'
      : sellForm.gameId === 'bgmi'
      ? 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80'
      : 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=600&q=80';

    const listing: AccountListing = {
      id: listingId,
      gameId: sellForm.gameId,
      title: sellForm.title,
      description: sellForm.description || `Excellent max level game user account. Verified skins counts: ${sellForm.skinsCount}.`,
      level: Number(sellForm.level),
      skinsCount: Number(sellForm.skinsCount),
      heroesCount: Number(sellForm.heroesCount),
      rank: sellForm.rank,
      price: Number(sellForm.price),
      sellerUid: currentUser.uid,
      sellerName: currentUser.displayName,
      status: 'pending',
      screenshots: screenshotBase64 ? [screenshotBase64] : [mockImagePlaceholder],
      createdAt: new Date().toISOString(),
      isVerifiedSeller: currentUser.isVerifiedSeller
    };

    store.addListing(listing);
    setFormSuccessMsg('Marketplace account uploaded successfully! Listing status is currently "Pending Audit" awaiting admin review.');
    
    // Reset listing form
    setSellForm({
      gameId: 'mlbb',
      title: '',
      description: '',
      level: 50,
      skinsCount: 20,
      heroesCount: 30,
      rank: 'Epic V',
      price: 50,
    });
    setScreenshotBase64('');
    setListingFileError(null);
    
    setTimeout(() => {
      setFormSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 font-sans text-slate-200" id="user-dashboard-wrapper">
      
      {/* Top Welcome Title Grid */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 pb-6 border-b border-indigo-950">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white hover:text-cyan-400 transition-colors uppercase tracking-tight flex items-center gap-2">
            <Trophy className="text-cyan-400 w-6 h-6" /> User Dashboard Terminal
          </h2>
          <p className="text-xs text-indigo-300 font-mono">WELCOME BACK, @{currentUser.displayName} • LEVEL 1 COVENANT GROUP</p>
        </div>
        
        {/* Verification Rank */}
        <div className="flex items-center gap-3">
          {currentUser.isVerifiedSeller ? (
            <span className="p-1 px-4 bg-emerald-950/40 border border-emerald-500 rounded-full text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED SELLER ASSURANCE
            </span>
          ) : (
            <span className="p-1 px-4 bg-slate-900 border border-slate-800 rounded-full text-[10px] text-slate-500 font-mono flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> BASIC GAMER BADGE
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Wallet controller (5 columns) */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Real wallet Card */}
          <div className="bg-gradient-to-br from-indigo-950/20 via-slate-950/20 to-slate-950/20 border border-white/10 rounded-3xl p-6 shadow-xl space-y-6 relative overflow-hidden glass-panel">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-505/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">DIGITAL CURRENCY PORTFOLIO</span>
                <span className="text-xs text-slate-500 font-mono">ZRADX SECURE ACCOUNT</span>
              </div>
              <CreditCard className="w-8 h-8 text-cyan-400 opacity-60" />
            </div>

            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide">Available Balance</p>
              <h1 className="text-4xl font-black font-mono text-white tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-cyan-300">
                ₹{currentUser.walletBalance.toFixed(2)}
              </h1>
            </div>

            <hr className="border-indigo-950" />

            {/* Quick Sandbox Deposits */}
            <div className="space-y-3">
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-extrabold">Instant Deposit (Rupees UPI / GPAY)</p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleDepositAmount(100)}
                  className="p-2 bg-slate-900 hover:bg-slate-800/80 border border-slate-950 text-xs font-mono font-bold text-cyan-300 rounded-xl cursor-pointer"
                >
                  +₹100
                </button>
                <button
                  type="button"
                  onClick={() => handleDepositAmount(500)}
                  className="p-2 bg-slate-900 hover:bg-slate-800/80 border border-slate-900 text-xs font-mono font-bold text-cyan-300 rounded-xl cursor-pointer"
                >
                  +₹500
                </button>
                <button
                  type="button"
                  onClick={() => handleDepositAmount(1000)}
                  className="p-2 bg-slate-900 hover:bg-slate-800/80 border border-slate-900 text-xs font-mono font-bold text-cyan-300 rounded-xl cursor-pointer"
                >
                  +₹1000
                </button>
              </div>

              {/* Manual input deposit */}
              <form onSubmit={submitDepositManual} className="flex gap-2">
                <input
                  type="number"
                  placeholder="Custom Deposit (₹)"
                  value={addAmountInput}
                  onChange={(e) => setAddAmountInput(e.target.value)}
                  className="flex-1 p-2 bg-slate-950 border border-indigo-950 text-xs font-mono text-white placeholder-slate-600 rounded-lg outline-none"
                />
                <button
                  type="submit"
                  className="p-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
                >
                  Load
                </button>
              </form>

              {depositSuccessMsg && (
                <p className="text-[10px] text-emerald-400 font-medium leading-relaxed mt-2 p-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  ✓ {depositSuccessMsg}
                </p>
              )}

              {/* Toggle sandbox UPI Qrcode QR */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setShowQRSandbox(!showQRSandbox)}
                  className="text-[10px] text-indigo-400 hover:text-cyan-300 font-bold uppercase tracking-wider flex items-center justify-center gap-1 mx-auto bg-slate-900/45 p-1.5 px-3 rounded-lg border border-slate-900"
                >
                  {showQRSandbox ? 'Hide QR Code' : 'Show UPI QR Code Scanner'}
                </button>
                {showQRSandbox && (
                  <div className="mt-4 p-4 bg-slate-50 border border-slate-200/50 rounded-2xl max-w-[240px] mx-auto text-zinc-950 shadow-xl space-y-3.5 relative overflow-hidden">
                    {/* Surjakanta User profile header */}
                    <div className="flex items-center gap-2 w-full justify-center">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 border border-white flex items-center justify-center text-white font-black text-[10px] shadow-sm shadow-cyan-500/10">
                        SK
                      </div>
                      <span className="text-sm font-bold tracking-tight text-slate-800">Surjakanta</span>
                    </div>

                    {/* Styled outer QR frame container */}
                    <div className="bg-white p-3 rounded-xl border border-zinc-200/50 shadow-inner w-full flex flex-col items-center relative overflow-hidden">
                      {/* Google Pay Logo / Chip inside center of QR Code overlay */}
                      <div className="relative">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=upi://pay?pa=shbubaneshori@okhdfcbank%26pn=Surjakanta%26am=${addAmountInput || '100'}%26cu=INR`}
                          alt="UPI QR Code"
                          className="w-28 h-28 select-none relative"
                        />
                        {/* Custom micro GPay logo pill overlay in the center of QR code */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-white p-0.5 rounded-full shadow-md border border-zinc-150 flex items-center justify-center w-6 h-6">
                            <span className="text-[5.5px] font-sans font-black bg-gradient-to-tr from-cyan-500 to-emerald-400 text-white rounded px-0.5 leading-none uppercase">GPAY</span>
                          </div>
                        </div>
                      </div>

                      {/* Payment UPI Details */}
                      <p className="text-[8px] font-mono font-black text-slate-700 mt-2 p-1 bg-slate-100 hover:bg-slate-200 transition-colors rounded border border-slate-200/60 leading-tight w-full break-all text-center">
                        shbubaneshori@okhdfcbank
                      </p>
                    </div>

                    <div className="text-center space-y-0.5">
                      <p className="text-[9px] text-zinc-500 font-medium tracking-tight">Scan to pay with any UPI app</p>
                      <button
                        type="button"
                        onClick={() => handleDepositAmount(parseFloat(addAmountInput) || 100)}
                        className="text-[8.5px] bg-indigo-600 active:bg-indigo-700 text-white font-bold uppercase tracking-wider p-1 px-2.5 rounded-md hover:scale-105 transition-all cursor-pointer mt-1 font-sans border-none inline-block shadow"
                      >
                        Confirm UPI Paid
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Audit ledgers log of Wallet balance changes */}
          <div className="p-6 rounded-3xl shadow-md glass-panel">
            <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-4">
              <History className="w-4 h-4 text-cyan-400" /> Wallet Balance Changelogs
            </h3>
            {transactions.length === 0 ? (
              <p className="text-xs text-slate-600 py-4 font-mono text-center">No transactions registered in current profile.</p>
            ) : (
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {transactions.map(tx => (
                  <div key={tx.id} className="p-3 bg-slate-900/60 rounded-xl border border-slate-900 text-xs flex justify-between items-center">
                    <div className="text-left">
                      <p className="font-bold text-slate-300">{tx.description}</p>
                      <p className="text-[9px] text-slate-500 font-mono uppercase">{new Date(tx.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`font-mono font-bold ${
                      tx.type === 'deposit' || tx.type === 'refund' ? 'text-emerald-400' : 'text-pink-500'
                    }`}>
                      {tx.type === 'deposit' || tx.type === 'refund' ? '+' : '-'}₹{tx.amount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order Tracking System */}
          <div className="p-6 rounded-3xl shadow-md glass-panel border border-cyan-500/20 relative overflow-hidden space-y-4 text-left">
            <span className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-cyan-500/5 blur-xl pointer-events-none"></span>
            <div>
              <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest block mb-1">REAL-TIME API DISPATCH</span>
              <h3 className="text-xs font-black font-mono text-white uppercase tracking-widest flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-cyan-400 animate-spin" /> Order Auto-API Tracker
              </h3>
              <p className="text-[10px] text-slate-500 font-sans mt-0.5">Track your in-game coins & credentials delivery progress instantly.</p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Paste Order ID here (e.g. zr_xyz)"
                value={trackingOrderIdInput}
                onChange={(e) => setTrackingOrderIdInput(e.target.value)}
                className="flex-1 p-2 bg-slate-950 border border-indigo-950/80 text-xs text-white placeholder-slate-700 rounded-lg outline-none font-mono"
              />
              <button
                onClick={() => handleTrackOrder(trackingOrderIdInput)}
                className="p-2 px-4 bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-bold uppercase rounded-lg transition-colors cursor-pointer font-sans"
              >
                Track
              </button>
            </div>

            {/* Stepper display if tracking search attempted */}
            {trackingSearchAttempted && (
              <div className="space-y-4 pt-2 border-t border-indigo-950">
                {trackedOrder ? (
                  <div className="space-y-3 font-mono">
                    {/* Status badge */}
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">STATUS LEVEL:</span>
                      <span className={`p-0.5 px-2 rounded-full font-black uppercase text-[8px] ${
                        trackedOrder.status === 'completed' ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30' : 'bg-amber-950/80 text-amber-400 border border-amber-500/30'
                      }`}>
                        {trackedOrder.status === 'completed' ? 'Auto-Delivered' : 'Awaiting Audit'}
                      </span>
                    </div>

                    {/* Stepper dots */}
                    <div className="flex items-center justify-between text-[8px] text-slate-400 px-2 py-1">
                      <div className="flex flex-col items-center">
                        <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 font-bold flex items-center justify-center text-[10px]">1</span>
                        <span className="mt-1 text-cyan-400 font-bold">Paid</span>
                      </div>
                      <div className="flex-1 h-[2px] bg-cyan-500 mx-1"></div>
                      <div className="flex flex-col items-center">
                        <span className={`w-5 h-5 rounded-full ${trackedOrder.status === 'completed' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-500'} font-bold flex items-center justify-center text-[10px]`}>2</span>
                        <span className={trackedOrder.status === 'completed' ? 'mt-1 text-cyan-400 font-bold' : 'mt-1 text-slate-600'}>Validated</span>
                      </div>
                      <div className="flex-1 h-[2px] bg-slate-800 mx-1"></div>
                      <div className="flex flex-col items-center">
                        <span className={`w-5 h-5 rounded-full ${trackedOrder.status === 'completed' ? 'bg-cyan-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-slate-500'} font-bold flex items-center justify-center text-[10px]`}>3</span>
                        <span className={trackedOrder.status === 'completed' ? 'mt-1 text-cyan-400 font-bold' : 'mt-1 text-slate-600'}>Auto-API</span>
                      </div>
                    </div>

                    {/* Terminal trace readouts */}
                    <div className="p-3 bg-black/90 rounded-xl border border-indigo-950 text-[9px] text-cyan-400 space-y-1.5 font-mono select-all overflow-x-auto max-h-36">
                      {trackingLogs.map((log, index) => (
                        <p key={index} className="leading-tight break-all">{log}</p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-rose-400 font-mono text-center py-2 bg-rose-950/10 border border-rose-500/10 rounded-lg">
                    ✕ Reference identifier mismatch. Verify details in order receipt ledger.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Loyalty & Referral Rewards Lobby */}
          <div className="p-6 rounded-3xl shadow-md glass-panel border border-white/5 space-y-5 text-left">
            <div>
              <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-widest block mb-1">PROFIT EXPANSION COVENANT</span>
              <h3 className="text-xs font-black font-mono text-white uppercase tracking-widest flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-purple-400" /> Loyalty & Referral Lobby
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Invite guild mates to unlock elite prices and higher cash margins.</p>
            </div>

            {/* Loyalty tier info */}
            <div className="p-3 bg-purple-950/15 border border-purple-500/10 rounded-2xl flex gap-3.5 items-center">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-700 rounded-xl flex items-center justify-center border border-purple-400 shadow-md flex-shrink-0">
                <Trophy className="w-5 h-5 text-yellow-300" />
              </div>
              <div className="flex-1 text-left">
                <div className="flex justify-between items-baseline text-[10px] font-mono">
                  <span className="text-white font-black">GOLD RESELLER STATS</span>
                  <span className="text-purple-400 font-bold">Lvl 2 Premium</span>
                </div>
                {/* Micro Progress Bar */}
                <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden border border-slate-900/50">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full" style={{ width: '65%' }}></div>
                </div>
                <p className="text-[8.5px] text-slate-500 font-medium mt-0.5">350 XP to Platinum (unlocks 3% default coin discounts)</p>
              </div>
            </div>

            {/* Referral link Generator */}
            <div className="space-y-2.5">
              <label className="text-[9px] text-slate-400 font-mono uppercase tracking-wider block font-bold">Your Unique Referral Link</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={`https://zradx.store/ref/${currentUser.displayName.toLowerCase()}`}
                  className="flex-1 p-2 bg-slate-950 border border-slate-900/60 text-xs text-slate-400 rounded-lg outline-none font-mono select-all"
                />
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="p-1.5 px-3 bg-indigo-950 hover:bg-slate-900 border border-indigo-850/40 text-xs font-bold text-indigo-400 rounded-lg transition-colors cursor-pointer uppercase font-mono text-[9px]"
                >
                  {copiedReferral ? 'Copied' : 'Copy'}
                </button>
              </div>
              
              {/* Referred friends tally */}
              <div className="pt-2 border-t border-indigo-950/30 space-y-2">
                <p className="text-[9px] text-slate-400 font-mono uppercase font-black">Active Referred Guild Mates</p>
                <div className="space-y-1.5 text-[10px] font-mono text-slate-500 text-left">
                  <div className="flex justify-between items-center p-1 px-1.5 bg-slate-950/30 rounded border border-slate-900">
                    <span>@sk_bubanes</span>
                    <span className="text-emerald-400 font-bold">+₹50 Credited</span>
                  </div>
                  <div className="flex justify-between items-center p-1 px-1.5 bg-slate-950/30 rounded border border-slate-900">
                    <span>@rohit_pro</span>
                    <span className="text-emerald-400 font-bold">+₹50 Credited</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Account selling Form and purchases (7 columns) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Sell Gaming Account Form */}
          <div className="p-6 sm:p-8 rounded-3xl shadow-xl space-y-6 glass-panel">
            <div>
              <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-widest block mb-1">MARKETPLACE ARBITRAGE</span>
              <h3 className="text-md sm:text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
                <PlusCircle className="text-purple-400 w-5 h-5" /> Sell Your Custom Gaming Account
              </h3>
              <p className="text-xs text-slate-400 mt-1">Submit listing credentials directly to ZRADX STORE below. Admin validates listings prior to public showcase.</p>
            </div>

            <form onSubmit={handleCreateListing} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Game select */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-indigo-300 font-mono uppercase font-black">Select Esports Title</label>
                <select
                  value={sellForm.gameId}
                  onChange={(e) => setSellForm(prev => ({ ...prev, gameId: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900/90 border border-slate-800 text-xs uppercase text-white rounded-lg outline-none"
                >
                  {games.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              {/* Title description */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-indigo-300 font-mono uppercase font-black">Account Display Title</label>
                <input
                  type="text"
                  placeholder="e.g. Mythical Glory, 120 skin, full heroes"
                  value={sellForm.title}
                  onChange={(e) => setSellForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900/90 border border-slate-805 text-xs text-white placeholder-slate-600 rounded-lg outline-none"
                />
              </div>

              {/* Level metadata */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-indigo-300 font-mono uppercase font-black">Account Level</label>
                <input
                  type="number"
                  value={sellForm.level}
                  onChange={(e) => setSellForm(prev => ({ ...prev, level: Number(e.target.value) }))}
                  className="w-full p-2.5 bg-slate-900/90 border border-slate-800 text-xs font-mono text-white rounded-lg outline-none"
                />
              </div>

              {/* Rank */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-indigo-300 font-mono uppercase font-black">Current Gaming Rank</label>
                <input
                  type="text"
                  value={sellForm.rank}
                  onChange={(e) => setSellForm(prev => ({ ...prev, rank: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900/90 border border-slate-800 text-xs text-white rounded-lg outline-none animate-fade-in"
                />
              </div>

              {/* skinsCount */}
              <div className="space-y-1.5 font-mono">
                <label className="text-[10px] text-indigo-300 uppercase font-black">Unlocked Skin Counts</label>
                <input
                  type="number"
                  value={sellForm.skinsCount}
                  onChange={(e) => setSellForm(prev => ({ ...prev, skinsCount: Number(e.target.value) }))}
                  className="w-full p-2.5 bg-slate-900/90 border border-slate-800 text-xs text-white rounded-lg outline-none"
                />
              </div>

              {/* heroes */}
              <div className="space-y-1.5 font-mono">
                <label className="text-[10px] text-indigo-300 uppercase font-black">Total Hero / Troop Count</label>
                <input
                  type="number"
                  value={sellForm.heroesCount}
                  onChange={(e) => setSellForm(prev => ({ ...prev, heroesCount: Number(e.target.value) }))}
                  className="w-full p-2.5 bg-slate-900/90 border border-slate-800 text-xs text-white rounded-lg outline-none"
                />
              </div>

              {/* Trade Price */}
              <div className="sm:col-span-2 space-y-1.5 relative">
                <label className="text-[10px] text-indigo-300 font-mono uppercase font-black">Listing Trade Price (₹)</label>
                <span className="absolute left-3 bottom-3 text-cyan-400 font-mono font-bold text-xs">₹</span>
                <input
                  type="number"
                  value={sellForm.price}
                  onChange={(e) => setSellForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                  className="w-full pl-7 pr-4 py-2.5 bg-slate-900/90 border border-slate-800 text-xs text-white rounded-lg outline-none font-mono"
                />
              </div>

              {/* Custom Image Upload Option */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[10px] text-indigo-300 font-mono uppercase font-black">Upload Account Screenshot / Proof Image</label>
                <div className="p-4 bg-slate-950/80 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-3">
                  {screenshotBase64 ? (
                    <div className="relative w-full max-w-xs aspect-video bg-neutral-900 rounded-xl overflow-hidden border border-slate-800 group">
                      <img src={screenshotBase64} alt="Account screenshot preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setScreenshotBase64('')}
                        className="absolute top-2 right-2 p-1.5 bg-red-950 hover:bg-red-900 border border-red-800 text-red-200 rounded-full cursor-pointer transition-colors"
                        title="Remove image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center gap-2 cursor-pointer w-full py-4 text-center group">
                      <Upload className="w-6 h-6 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
                      <div>
                        <p className="text-xs font-bold text-slate-350">Click or Drag your screenshot image</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">Saves directly. PNG, JPG, or WEBP (Max 1.5MB)</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                  {listingFileError && (
                    <p className="text-[10px] text-pink-500 font-medium">✕ {listingFileError}</p>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[10px] text-indigo-300 font-mono uppercase font-black">Detailed Specs / Skin Highlights</label>
                <textarea
                  placeholder="Tell buyers about rare items, link status, or email verification assurances..."
                  rows={2}
                  value={sellForm.description}
                  onChange={(e) => setSellForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900/90 border border-slate-800 text-xs text-white placeholder-slate-600 rounded-lg outline-none font-sans"
                />
              </div>

              {formErrorMsg && (
                <p className="sm:col-span-2 text-[10px] text-pink-500 font-medium">✕ {formErrorMsg}</p>
              )}

              {formSuccessMsg && (
                <p className="sm:col-span-2 text-[10px] text-emerald-400 font-medium">✓ {formSuccessMsg}</p>
              )}

              <button
                type="submit"
                className="sm:col-span-2 p-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white rounded-xl text-xs font-bold tracking-wider uppercase hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-md shadow-purple-500/10"
              >
                Upload Account credentials to audit
              </button>
            </form>
          </div>

          {/* User listed accounts and verified items progress */}
          <div className="p-6 rounded-3xl shadow-md glass-panel">
            <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-4">
              <PlusCircle className="w-4 h-4 text-purple-400" /> Your Listed Gaming Accounts
            </h3>
            {myListings.length === 0 ? (
              <p className="text-xs text-slate-600 py-6 text-center font-mono">You haven't listed any accounts yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myListings.map(l => (
                  <div key={l.id} className="p-4 bg-slate-900/50 border border-slate-900 rounded-2xl flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[9px] font-mono p-0.5 px-2 rounded font-bold uppercase ${
                          l.status === 'active'
                            ? 'bg-emerald-950 border border-emerald-500 text-emerald-400'
                            : l.status === 'pending'
                            ? 'bg-amber-950 border border-amber-500 text-amber-400 animate-pulse'
                            : l.status === 'sold'
                            ? 'bg-indigo-950 border border-indigo-500 text-indigo-400'
                            : 'bg-red-950 border border-red-500 text-red-400'
                        }`}>
                          {l.status === 'active' ? 'Active Store' : l.status === 'pending' ? 'Pending Audit' : l.status === 'sold' ? 'SOLD OUT' : 'Rejected'}
                        </span>
                        <span className="text-cyan-400 font-mono font-bold text-xs">₹{l.price}</span>
                      </div>
                      <h4 className="text-xs font-bold text-white line-clamp-1">{l.title}</h4>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">Level: {l.level} • Skins: {l.skinsCount}</p>
                    </div>

                    {l.status === 'pending' && (
                      <button
                        onClick={() => store.deleteListing(l.id)}
                        className="mt-4 p-1 text-[9px] text-red-500 hover:text-white hover:bg-red-955 rounded transition-colors cursor-pointer text-left"
                      >
                        ✕ Cancel Listing Upload
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* User's Checkout Order logs and purchase history */}
          <div className="p-6 rounded-3xl shadow-md glass-panel">
            <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-4">
              <History className="w-4 h-4 text-pink-400" /> Procurement Order History
            </h3>
            {orders.length === 0 ? (
              <p className="text-xs text-slate-600 py-8 text-center font-mono">No purchase receipts detected under your account.</p>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="p-4 bg-slate-900/60 rounded-2xl border border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs font-mono">
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold">{order.packageName || order.listingTitle}</span>
                        <span className="text-[9px] text-slate-500 uppercase">({order.type})</span>
                      </div>
                      <p className="text-[9px] text-slate-500 mt-1">ORDER REFERENCE: #{order.id.slice(6, 16).toUpperCase()}</p>
                      {order.targetPlayerId && order.type === 'topup' && (
                        <p className="text-[10px] text-cyan-400 mt-0.5">Destination Game ID: {order.targetPlayerId}</p>
                      )}
                      <span className="text-[8px] text-slate-600 block mt-1">{new Date(order.createdAt).toLocaleString()}</span>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="text-right">
                        <span className="text-cyan-400 font-bold block">₹{order.pricePaid.toFixed(2)}</span>
                        <span className={`text-[8px] font-black uppercase text-center font-mono p-0.5 px-2 rounded inline-block ${
                          order.status === 'completed'
                            ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-500/20'
                            : order.status === 'pending'
                            ? 'text-amber-400 bg-amber-950/40 border border-amber-500/20 animate-pulse'
                            : 'text-slate-400 bg-slate-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>

                      {/* Refund trigger button if pending/completed in mockup sandbox */}
                      {order.status === 'completed' && (
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to cancel and request instant sandbox wallet refund?')) {
                              store.updateOrderStatus(order.id, 'refunded');
                            }
                          }}
                          className="p-1 px-3 bg-slate-950 hover:bg-red-950 hover:text-white border border-slate-850 rounded text-[9px] uppercase font-bold text-red-400 transition-colors cursor-pointer"
                        >
                          REFUND
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
