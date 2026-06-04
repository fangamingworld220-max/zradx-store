/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, BarChart3, Database, KeyRound, Gamepad2, Layers, Group, CheckSquare, PlusCircle, UserCog, Ban, Users, Gift, Trash, ShieldX, RefreshCw, FileText, CheckCircle2, Upload, X, Edit2, Check } from 'lucide-react';
import { store, seedLocalStorage } from '../lib/firebase';
import { Game, TopUpPackage, AccountListing, Order, UserProfile, PromoCode, SystemStats, SupportTicket } from '../types';

interface AdminPanelProps {
  currentUser: UserProfile | null;
  onNavigateToTab: (tab: string) => void;
}

export default function AdminPanel({ currentUser, onNavigateToTab }: AdminPanelProps) {
  const [games, setGames] = useState<Game[]>([]);
  const [packages, setPackages] = useState<TopUpPackage[]>([]);
  const [listings, setListings] = useState<AccountListing[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [stats, setStats] = useState<SystemStats>({ totalSales: 0, totalUsers: 0, pendingOrders: 0, revenue: 0 });

  // Inline package pricing state
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [editPriceVal, setEditPriceVal] = useState<number>(0);
  const [editDiscountVal, setEditDiscountVal] = useState<number>(0);
  
  // Game editing state
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [deletingGameId, setDeletingGameId] = useState<string | null>(null);

  // Add Game fields state
  const [gameForm, setGameForm] = useState({
    id: '',
    name: '',
    categoryBannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    categoryPhotoUrl: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=300&q=80',
    idFieldLabel: 'Player ID',
  });

  const [dragActive, setDragActive] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setFileError(null);
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setFileError('Invalid file format. Please upload a PNG or JPEG image.');
      return;
    }
    
    // Check size < 1.5MB to fit local database storage constraint
    if (file.size > 1.5 * 1024 * 1024) {
      setFileError('Image too large (must be under 1.5 MB) for local database storage.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === 'string') {
        setGameForm(prev => ({ ...prev, categoryBannerUrl: e.target.result as string }));
      }
    };
    reader.onerror = () => {
      setFileError('Failed to read image. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  // Add Package fields state
  const [pkgForm, setPkgForm] = useState({
    gameId: 'mlbb',
    name: '',
    price: 4.99,
    discountPrice: 3.99,
    stock: 200,
  });

  // Add Promo code fields state
  const [promoForm, setPromoForm] = useState({
    code: '',
    discountPercentage: 10,
    maxDiscount: 20,
    isActive: true,
  });

  // Standard features list for account sales
  const DEFAULT_FEATURES_LIST = [
    "Full Email Access (Changeable Mail)",
    "No 3rd Party Social Accounts Linked",
    "Lifetime Direct Anti-Pullback Protection",
    "Premium/Epic Character Skins Available",
    "Supercell / Moonton Secure Linked Info",
    "Active Season Premium Battlepass",
    "Instant Log-in Credentials Handover"
  ];

  // Account creation state
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [deletingListingId, setDeletingListingId] = useState<string | null>(null);
  const [deletingTicketId, setDeletingTicketId] = useState<string | null>(null);
  const [listingForm, setListingForm] = useState({
    gameId: 'mlbb',
    title: '',
    description: '',
    level: 50,
    skinsCount: 20,
    heroesCount: 15,
    rank: 'Epic III',
    price: 1500,
    screenshots: [] as string[],
    sellerName: 'ZRADX Admin',
    sellerUid: 'admin-id-master',
    status: 'active' as 'pending' | 'active' | 'sold' | 'rejected',
    availableFeatures: [
      "Full Email Access (Changeable Mail)",
      "No 3rd Party Social Accounts Linked",
      "Lifetime Direct Anti-Pullback Protection",
      "Instant Log-in Credentials Handover"
    ] as string[],
    unavailableFeatures: [
      "Premium/Epic Character Skins Available",
      "Supercell / Moonton Secure Linked Info",
      "Active Season Premium Battlepass"
    ] as string[],
  });
  const [listingDragActive, setListingDragActive] = useState(false);
  const [listingFileError, setListingFileError] = useState<string | null>(null);
  const [listingsFilter, setListingsFilter] = useState<string>('all');

  // Toggle sub-menus inside admin panel
  const [activeAdminSubTab, setActiveAdminSubTab] = useState<'stats' | 'games_packages' | 'listings' | 'orders' | 'users' | 'tickets' | 'add_accounts'>('stats');
  const [adminRepliesState, setAdminRepliesState] = useState<Record<string, string>>({});
  const [selectedScreenshotOrder, setSelectedScreenshotOrder] = useState<Order | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdminData = () => {
      setGames(store.getGames());
      setPackages(store.getPackages());
      setListings(store.getListings());
      setOrders(store.getOrders());
      setUsers(store.getUsers());
      setPromos(store.getPromos());
      setTickets(store.getTickets());
      setStats(store.getSystemAnalytics());
    };

    fetchAdminData();
    const unsubscribe = store.subscribe(fetchAdminData);
    return () => unsubscribe();
  }, []);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="w-full max-w-lg mx-auto py-20 px-6 text-center text-slate-400 space-y-6 font-sans border border-slate-900 rounded-3xl bg-slate-950/20">
        <ShieldX className="w-16 h-16 mx-auto text-pink-500 opacity-60 animate-bounce" />
        <h3 className="text-xl font-bold text-white uppercase tracking-wider">Restricted Administration Access</h3>
        <p className="text-xs leading-relaxed">
          The requested admin console utilizes credentials authentication. Log in using our pre-authorized developer account <strong>shbubaneshori@gmail.com</strong> to gain automatic master controls and manage games, orders, listings, and wallet parameters smoothly.
        </p>
        <button
          onClick={() => onNavigateToTab('profile')}
          className="p-3 px-8 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 font-bold text-white text-xs uppercase rounded-xl hover:scale-105 cursor-pointer shadow-lg shadow-pink-500/15"
        >
          Sign-In Authorized ID
        </button>
      </div>
    );
  }

  const handleAddGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameForm.id || !gameForm.name) {
      alert('Kindly fill game ID and corresponding title.');
      return;
    }
    const slug = gameForm.id.toLowerCase().replace(/\s+/g, '-');
    const model: Game = {
      id: slug,
      name: gameForm.name,
      categoryBannerUrl: gameForm.categoryBannerUrl,
      categoryPhotoUrl: gameForm.categoryPhotoUrl,
      idFieldLabel: gameForm.idFieldLabel,
    };

    if (editingGameId) {
      // Edit mode
      store.editGame({
        ...model,
        id: editingGameId, // ID remains immutable during updates
      });
      alert(`Game category "${gameForm.name}" updated successfully!`);
      setEditingGameId(null);
    } else {
      // Add mode
      // Prevent duplicate slugs
      if (games.some(g => g.id === slug)) {
        alert(`Error: A game category with slug ID "${slug}" already exists. Please choose a unique ID.`);
        return;
      }
      store.addGame(model);
      alert(`Game category "${gameForm.name}" created and published live successfully!`);
    }

    setGameForm({
      id: '',
      name: '',
      categoryBannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
      categoryPhotoUrl: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=300&q=80',
      idFieldLabel: 'Player ID',
    });
  };

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgForm.name || pkgForm.price <= 0) {
      alert('Fill standard package name and assign valid numbers.');
      return;
    }
    const model: TopUpPackage = {
      id: 'pkg_' + Date.now().toString(36),
      gameId: pkgForm.gameId,
      name: pkgForm.name,
      price: Number(pkgForm.price),
      discountPrice: Number(pkgForm.discountPrice),
      stock: Number(pkgForm.stock),
    };
    store.addPackage(model);
    alert(`Diamond/UC package "${pkgForm.name}" added successfully!`);
    setPkgForm({
      gameId: 'mlbb',
      name: '',
      price: 4.99,
      discountPrice: 3.99,
      stock: 200,
    });
  };

  const handleAddPromoCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoForm.code || promoForm.discountPercentage <= 0) {
      alert('Code must have characters and a positive discount multiplier.');
      return;
    }
    const model: PromoCode = {
      code: promoForm.code.toUpperCase(),
      discountPercentage: Number(promoForm.discountPercentage),
      maxDiscount: Number(promoForm.maxDiscount),
      isActive: promoForm.isActive,
    };
    store.addPromo(model);
    alert(`Active coupon "${promoForm.code.toUpperCase()}" provisioned successfully!`);
    setPromoForm({
      code: '',
      discountPercentage: 10,
      maxDiscount: 20,
      isActive: true,
    });
  };

  const handleListingFile = (file: File) => {
    setListingFileError(null);
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setListingFileError('Invalid file format. Please upload a PNG or JPEG image.');
      return;
    }
    
    if (file.size > 1.5 * 1024 * 1024) {
      setListingFileError('Image too large (must be under 1.5 MB) for storage limits.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === 'string') {
        setListingForm(prev => ({ 
          ...prev, 
          screenshots: [e.target.result as string] 
        }));
      }
    };
    reader.onerror = () => {
      setListingFileError('Failed to read image. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleAddListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listingForm.title || !listingForm.price || !listingForm.rank) {
      alert('Kindly key in listing title, price, and rank tier details.');
      return;
    }
    
    if (editingListingId) {
      // Edit Mode
      const existingListing = listings.find(l => l.id === editingListingId);
      if (!existingListing) return;

      const updatedListing: AccountListing = {
        ...existingListing,
        gameId: listingForm.gameId,
        title: listingForm.title,
        description: listingForm.description,
        level: Number(listingForm.level),
        skinsCount: Number(listingForm.skinsCount),
        heroesCount: Number(listingForm.heroesCount),
        rank: listingForm.rank,
        price: Number(listingForm.price),
        screenshots: listingForm.screenshots,
        status: listingForm.status,
        availableFeatures: listingForm.availableFeatures,
        unavailableFeatures: listingForm.unavailableFeatures,
      };

      store.editListing(updatedListing);
      alert(`Gamer account "${listingForm.title}" modified successfully!`);
      setEditingListingId(null);
    } else {
      // Create Mode
      const newListing: AccountListing = {
        id: 'list_' + Date.now().toString(36),
        gameId: listingForm.gameId,
        title: listingForm.title,
        description: listingForm.description,
        level: Number(listingForm.level),
        skinsCount: Number(listingForm.skinsCount),
        heroesCount: Number(listingForm.heroesCount),
        rank: listingForm.rank,
        price: Number(listingForm.price),
        sellerUid: listingForm.sellerUid || 'admin-id-master',
        sellerName: listingForm.sellerName || 'ZRADX Admin',
        status: listingForm.status || 'active', // Direct status set (active/sold)
        screenshots: listingForm.screenshots.length > 0 ? listingForm.screenshots : ['https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80'],
        createdAt: new Date().toISOString(),
        availableFeatures: listingForm.availableFeatures,
        unavailableFeatures: listingForm.unavailableFeatures,
      };

      store.addListing(newListing);
      alert(`Gamer account "${listingForm.title}" published live for buyers successfully!`);
    }

    // Reset Form
    setListingForm({
      gameId: 'mlbb',
      title: '',
      description: '',
      level: 50,
      skinsCount: 20,
      heroesCount: 15,
      rank: 'Epic III',
      price: 1500,
      screenshots: [],
      sellerName: 'ZRADX Admin',
      sellerUid: 'admin-id-master',
      status: 'active',
      availableFeatures: [
        "Full Email Access (Changeable Mail)",
        "No 3rd Party Social Accounts Linked",
        "Lifetime Direct Anti-Pullback Protection",
        "Instant Log-in Credentials Handover"
      ],
      unavailableFeatures: [
        "Premium/Epic Character Skins Available",
        "Supercell / Moonton Secure Linked Info",
        "Active Season Premium Battlepass"
      ],
    });
  };

  const handleListingVerification = (listingId: string, action: 'active' | 'rejected') => {
    store.updateListingStatus(listingId, action);
  };

  const handleOrderStatusToggle = (orderId: string, status: 'pending' | 'completed' | 'refunded') => {
    store.updateOrderStatus(orderId, status);
  };

  const handleDeleteOrder = (orderId: string) => {
    store.deleteOrder(orderId);
  };

  const handleAddDemoUserFunds = (uid: string, amount: number) => {
    store.addWalletBalance(uid, amount);
  };

  const handleToggleVerifiedSellerBadge = (uid: string) => {
    store.toggleSellerVerification(uid);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 font-sans text-slate-200" id="admin-panel-root">
      
      {/* Admin Title Card banner */}
      <div className="relative mb-10 text-left bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/80 p-6 sm:p-8 rounded-3xl border border-pink-500/20 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-10 w-44 h-44 bg-pink-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="p-1 px-3 bg-pink-500/10 border border-pink-550/40 rounded-full text-[9px] font-mono tracking-widest text-pink-400 font-bold uppercase mb-2 inline-block">
              ZRADX CONTROL ROOM
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight antialiased flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-pink-500" /> Administrative Hub
            </h1>
            <p className="text-xs text-indigo-300 font-mono mt-0.5">MANAGE GAMER LISTINGS, DISPATCH TOPUPS AND LEDGER BALANCES</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                seedLocalStorage();
                setOrders(store.getOrders());
                setListings(store.getListings());
                alert('Database resynced and seeded with clean Esports samples.');
              }}
              className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-850 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" /> Reset Mock DB
            </button>
          </div>
        </div>
      </div>

      {/* Admin sub-menu navigations */}
      <div className="flex flex-wrap gap-2 mb-8" id="admin-tabs">
        <button
          onClick={() => setActiveAdminSubTab('stats')}
          className={`p-3 px-5 rounded-xl border text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer ${
            activeAdminSubTab === 'stats'
              ? 'bg-gradient-to-r from-indigo-950/60 to-purple-900/60 border-purple-500 text-white shadow-lg shadow-purple-500/5'
              : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-white'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-purple-400" /> Stats & Promos
        </button>
        <button
          onClick={() => setActiveAdminSubTab('games_packages')}
          className={`p-3 px-5 rounded-xl border text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer ${
            activeAdminSubTab === 'games_packages'
              ? 'bg-gradient-to-r from-indigo-950/60 to-purple-900/60 border-purple-500 text-white shadow-lg shadow-purple-500/5'
              : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-white'
          }`}
        >
          <Gamepad2 className="w-4 h-4 text-cyan-400" /> Game Catalog Setup
        </button>
        <button
          onClick={() => setActiveAdminSubTab('add_accounts')}
          className={`p-3 px-5 rounded-xl border text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer ${
            activeAdminSubTab === 'add_accounts'
              ? 'bg-gradient-to-r from-indigo-950/60 to-purple-900/60 border-purple-500 text-white shadow-lg shadow-purple-500/5'
              : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-white'
          }`}
        >
          <PlusCircle className="w-4 h-4 text-emerald-400" /> Add Game Accounts
        </button>
        <button
          onClick={() => setActiveAdminSubTab('listings')}
          className={`p-3 px-5 rounded-xl border text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer ${
            activeAdminSubTab === 'listings'
              ? 'bg-gradient-to-r from-indigo-950/60 to-purple-900/60 border-purple-500 text-white shadow-lg shadow-purple-500/5'
              : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-white'
          }`}
        >
          <CheckSquare className="w-4 h-4 text-amber-400" /> Account Audit ({listings.filter(l => l.status === 'pending').length})
        </button>
        <button
          onClick={() => setActiveAdminSubTab('orders')}
          className={`p-3 px-5 rounded-xl border text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer ${
            activeAdminSubTab === 'orders'
              ? 'bg-gradient-to-r from-indigo-950/60 to-purple-900/60 border-purple-500 text-white shadow-lg shadow-purple-500/5'
              : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4 text-pink-400" /> Order Tracking
        </button>
        <button
          onClick={() => setActiveAdminSubTab('users')}
          className={`p-3 px-5 rounded-xl border text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer ${
            activeAdminSubTab === 'users'
              ? 'bg-gradient-to-r from-indigo-950/60 to-purple-900/60 border-purple-500 text-white shadow-lg shadow-purple-500/5'
              : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-white'
          }`}
        >
          <UserCog className="w-4 h-4 text-blue-400" /> User Ledger
        </button>
        <button
          onClick={() => setActiveAdminSubTab('tickets')}
          className={`p-3 px-5 rounded-xl border text-xs font-bold transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer ${
            activeAdminSubTab === 'tickets'
              ? 'bg-gradient-to-r from-indigo-950/60 to-purple-900/60 border-purple-500 text-white shadow-lg shadow-purple-500/5'
              : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4 text-emerald-400" /> Support Tickets ({tickets.filter(t => t.status !== 'resolved').length})
        </button>
      </div>

      {/* SUBTAB 1: System stats & promotional coupon configurations */}
      {activeAdminSubTab === 'stats' && (
        <div className="space-y-8 animate-fade-in" id="admin-subtab-stats">
          
          {/* stats tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-6 rounded-3xl text-left border border-white/5 glass-panel">
              <span className="text-[10px] font-mono text-slate-500 font-black block uppercase mb-1">Total revenue log</span>
              <p className="text-2xl font-black font-mono text-emerald-400">₹{stats.revenue.toFixed(2)}</p>
            </div>
            <div className="p-6 rounded-3xl text-left border border-white/5 glass-panel">
              <span className="text-[10px] font-mono text-slate-500 font-black block uppercase mb-1">Overall Sales</span>
              <p className="text-2xl font-black font-mono text-white">{stats.totalSales}</p>
            </div>
            <div className="p-6 rounded-3xl text-left border border-white/5 glass-panel">
              <span className="text-[10px] font-mono text-slate-500 font-black block uppercase mb-1">Unprocessed orders</span>
              <p className="text-2xl font-black font-mono text-pink-400">{stats.pendingOrders}</p>
            </div>
            <div className="p-6 rounded-3xl text-left border border-white/5 glass-panel">
              <span className="text-[10px] font-mono text-slate-500 font-black block uppercase mb-1">Registered Users</span>
              <p className="text-2xl font-black font-mono text-cyan-400">{stats.totalUsers}</p>
            </div>
          </div>

          {/* SVG Analytical Chart and coupons list split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Custom SVG telemetry display chart */}
            <div className="lg:col-span-7 p-6 rounded-3xl space-y-4 text-left glass-panel">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-purple-400" /> Live Revenue Progression Graph
              </h3>
              
              {/* Custom High Polished SVG bar line chart */}
              <div className="w-full h-56 bg-slate-900/60 rounded-2xl border border-indigo-955 flex flex-col justify-end p-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                
                {/* Visual Grid Lines */}
                <div className="absolute inset-x-0 top-1/4 border-t border-slate-900/80 text-[8px] text-slate-700 font-mono py-1 pr-2 text-right">₹50000</div>
                <div className="absolute inset-x-0 top-2/4 border-t border-slate-900/80 text-[8px] text-slate-700 font-mono py-1 pr-2 text-right">₹25000</div>
                <div className="absolute inset-x-0 top-3/4 border-t border-slate-900/80 text-[8px] text-slate-700 font-mono py-1 pr-2 text-right">₹5000</div>

                {/* Bars */}
                <div className="flex justify-around items-end h-full z-10 w-full pt-10 font-mono">
                  <div className="flex flex-col items-center gap-2 group w-12 cursor-pointer">
                    <span className="text-[9px] text-pink-500 opacity-0 group-hover:opacity-100 transition-opacity font-bold">₹14999</span>
                    <div className="w-4 bg-gradient-to-t from-purple-800 to-pink-500 rounded-t-lg transition-transform duration-500 hover:scale-x-125" style={{ height: '35%' }}></div>
                    <span className="text-[8px] text-slate-500">MLBB Acc</span>
                  </div>
                  
                  <div className="flex flex-col items-center gap-2 group w-12 cursor-pointer">
                    <span className="text-[9px] text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold">₹3200</span>
                    <div className="w-4 bg-gradient-to-t from-cyan-600 to-slate-400 rounded-t-lg" style={{ height: '12%' }}></div>
                    <span className="text-[8px] text-slate-500">Top-Ups</span>
                  </div>

                  <div className="flex flex-col items-center gap-2 group w-12 cursor-pointer">
                    <span className="text-[9px] text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold">₹19999</span>
                    <div className="w-4 bg-gradient-to-t from-purple-800 to-indigo-500 rounded-t-lg" style={{ height: '54%' }}></div>
                    <span className="text-[8px] text-slate-500">COC Accs</span>
                  </div>

                  <div className="flex flex-col items-center gap-2 group w-12 cursor-pointer">
                    <span className="text-[9px] text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold">₹38200</span>
                    <div className="w-4 bg-gradient-to-t from-emerald-600 via-teal-500 to-cyan-400 rounded-t-lg" style={{ height: '88%' }}></div>
                    <span className="text-[8px] text-slate-400 font-bold">Total Gain</span>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-slate-600 font-mono uppercase text-center mt-1">Aggregated statistics computed from direct wallet purchases.</p>
            </div>

            {/* Promo Codes Configuration center */}
            <div className="lg:col-span-5 p-6 rounded-3xl space-y-6 text-left glass-panel">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-cyan-400" /> Active Promo Coupons Module
                </h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">MANAGE CHECKOUT DISCOUNT CODES</p>
              </div>

              {/* Add form */}
              <form onSubmit={handleAddPromoCode} className="space-y-3 p-4 bg-slate-900/60 rounded-2xl border border-indigo-955">
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div>
                    <label className="text-[8px] text-slate-500 uppercase font-black">Coupon Code</label>
                    <input
                      type="text"
                      placeholder="e.g. ULTRA20"
                      value={promoForm.code}
                      onChange={(e) => setPromoForm(prev => ({ ...prev, code: e.target.value }))}
                      className="w-full mt-1 p-2 bg-slate-950 border border-indigo-950 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[8px] text-slate-500 uppercase font-black">Discount (%)</label>
                    <input
                      type="number"
                      value={promoForm.discountPercentage}
                      onChange={(e) => setPromoForm(prev => ({ ...prev, discountPercentage: Number(e.target.value) }))}
                      className="w-full mt-1 p-2 bg-slate-950 border border-indigo-950 rounded-lg text-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full p-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  Create Coupon Code
                </button>
              </form>

              {/* Active Coupons List */}
              <div className="space-y-2">
                <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Active Coupon Logs</p>
                {promos.length === 0 ? (
                  <p className="text-xs text-slate-600 font-mono text-center">No active code logs provisioned.</p>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {promos.map(p => (
                      <div key={p.code} className="p-2 px-3 bg-slate-900 border border-slate-950 text-xs font-mono flex justify-between rounded-lg">
                        <span className="text-cyan-300 font-bold">{p.code}</span>
                        <span className="text-emerald-400">{p.discountPercentage}% OFF</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: Game Category Creation & Packages Add */}
      {activeAdminSubTab === 'games_packages' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in" id="admin-subtab-catalog">
          {/* Create games categories */}
          <div className={`p-6 rounded-3xl space-y-6 text-left glass-panel transition-all duration-500 relative overflow-hidden ${
            editingGameId 
              ? 'border border-indigo-500/50 shadow-2xl shadow-indigo-500/10' 
              : 'border border-slate-900'
          }`}>
            {editingGameId && (
              <div className="absolute top-0 right-0 left-0 bg-indigo-500/10 border-b border-indigo-500/20 px-6 py-2.5 flex items-center justify-between text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest animate-pulse">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></span>
                  Active Editing Mode: {editingGameId.toUpperCase()}
                </span>
                <button 
                  type="button" 
                  onClick={() => {
                    setEditingGameId(null);
                    setGameForm({
                      id: '',
                      name: '',
                      categoryBannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
                      categoryPhotoUrl: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=300&q=80',
                      idFieldLabel: 'Player ID',
                    });
                  }}
                  className="text-slate-400 hover:text-slate-200 uppercase text-[9px] tracking-widest cursor-pointer hover:underline transition-all"
                >
                  Reset Form
                </button>
              </div>
            )}

            <div className={`transition-all duration-300 ${editingGameId ? 'pt-6' : ''}`}>
              <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Gamepad2 className="w-5 h-5 text-cyan-400 animate-spin-slow" /> {editingGameId ? 'Update Esports Game Title' : 'Create Esports Game Title'}
              </h3>
              <p className="text-xs text-slate-400">
                {editingGameId ? 'Modifying existing catalog entry metadata and receiver requirements.' : 'Launch new game top-up shelves onto ZRADX STORE.'}
              </p>
            </div>

            <form onSubmit={handleAddGame} className="space-y-4">
              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-[9px] text-slate-500 uppercase font-bold">Game ID Slug (e.g. wildrift, apex)</label>
                <input
                  type="text"
                  placeholder="wildrift"
                  value={gameForm.id}
                  disabled={!!editingGameId}
                  onChange={(e) => setGameForm(prev => ({ ...prev, id: e.target.value }))}
                  className={`w-full p-2.5 bg-slate-900 border rounded-lg text-white font-sans outline-none transition-all ${
                    editingGameId 
                      ? 'border-indigo-950/60 opacity-60 text-slate-400 focus:border-indigo-950' 
                      : 'border-slate-800 focus:border-cyan-500/50'
                  }`}
                />
                {editingGameId && (
                  <p className="text-[9px] text-slate-500 italic mt-1">Unique game identifier slugs cannot be modified after initial catalog publishing.</p>
                )}
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-[9px] text-slate-500 uppercase font-bold">Public Title Name</label>
                <input
                  type="text"
                  placeholder="Apex Legends Mobile"
                  value={gameForm.name}
                  onChange={(e) => setGameForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900 border border-slate-800 focus:border-cyan-500/50 rounded-lg text-white font-sans outline-none transition-all"
                  required
                />
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-[9px] text-slate-500 uppercase font-bold">Receiver Field Identifier Label</label>
                <input
                  type="text"
                  placeholder="e.g. Origin IGN, Zone ID"
                  value={gameForm.idFieldLabel}
                  onChange={(e) => setGameForm(prev => ({ ...prev, idFieldLabel: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900 border border-slate-800 focus:border-cyan-500/50 rounded-lg text-white font-sans outline-none transition-all"
                  required
                />
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-[9px] text-slate-500 uppercase font-bold">Category Banner Image</label>
                
                {gameForm.categoryBannerUrl && gameForm.categoryBannerUrl !== 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80' ? (
                  <div className="relative border border-slate-850 rounded-xl p-3 bg-slate-950/60 flex items-center gap-3">
                    <img 
                      src={gameForm.categoryBannerUrl} 
                      alt="Banner Preview" 
                      className="w-16 h-10 object-cover rounded border border-slate-800 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-slate-300 truncate font-bold font-sans">Uploaded Image</p>
                      <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider">Ready to publish</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGameForm(prev => ({ ...prev, categoryBannerUrl: '' }))}
                      className="p-1 px-2 text-[10px] bg-slate-900 hover:bg-rose-955/20 text-slate-400 hover:text-rose-450 rounded-lg border border-slate-800 hover:border-rose-900/50 cursor-pointer transition-all flex items-center gap-1 font-sans"
                    >
                      <X className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleFile(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => {
                      document.getElementById('banner-file-input')?.click();
                    }}
                    className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                      dragActive 
                        ? 'border-indigo-500 bg-indigo-950/30' 
                        : 'border-slate-800 hover:border-indigo-500/50 bg-slate-900/60 hover:bg-slate-900/90'
                    }`}
                  >
                    <input
                      id="banner-file-input"
                      type="file"
                      accept="image/png, image/jpeg"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFile(e.target.files[0]);
                        }
                      }}
                    />
                    <div className={`p-2.5 rounded-full transition-all ${dragActive ? 'bg-indigo-500/10 text-indigo-400 scale-110' : 'bg-slate-950/60 text-slate-400'}`}>
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-205 font-sans font-medium">
                        Drag & drop category banner, or <span className="text-indigo-400 font-bold hover:underline">browse</span>
                      </p>
                      <p className="text-[9px] text-slate-500 uppercase mt-1 tracking-wider">
                        Supports PNG or JPEG (Max 1.5MB)
                      </p>
                    </div>
                  </div>
                )}
                
                {fileError && (
                  <p className="text-[10px] text-rose-500 font-sans font-medium mt-1">{fileError}</p>
                )}
              </div>

              <div className="flex gap-2">
                {editingGameId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGameId(null);
                      setGameForm({
                        id: '',
                        name: '',
                        categoryBannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
                        categoryPhotoUrl: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=300&q=80',
                        idFieldLabel: 'Player ID',
                      });
                    }}
                    className="flex-1 p-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-all active:scale-97"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="submit"
                  className={`p-3 text-white text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-all active:scale-97 ${
                    editingGameId ? 'flex-[2] bg-indigo-600 hover:bg-indigo-500' : 'w-full bg-cyan-600 hover:bg-cyan-500'
                  }`}
                >
                  {editingGameId ? 'Save Game Changes' : 'Publish New Game Title Catalog'}
                </button>
              </div>
            </form>

            {/* Divider line */}
            <div className="border-t border-slate-900/60 pt-5 mt-2" />

            {/* List of uploaded games */}
            <div className="space-y-3.5" id="active-games-registry-hub">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Gamepad2 className="w-4 h-4 text-cyan-500" /> Active Game Entries ({games.length})
                </h4>
                <span className="text-[9px] text-slate-550 font-mono uppercase bg-slate-900/80 px-2 py-0.5 rounded-md border border-slate-800/40">Manage</span>
              </div>

              {games.length === 0 ? (
                <p className="text-xs text-slate-550 font-mono italic text-center py-6 bg-slate-950/20 rounded-xl border border-dashed border-slate-900" id="game-registry-empty">
                  No esports games registered in catalog.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1 scrollbar-thin" id="game-registry-items-list">
                  <AnimatePresence initial={false}>
                    {games.map(game => {
                      const isDeleting = deletingGameId === game.id;
                      const isEditing = editingGameId === game.id;

                      return (
                        <motion.div 
                          key={game.id} 
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, x: -30 }}
                          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                          className={`group p-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 border transition-all duration-300 relative overflow-hidden ${
                            isEditing 
                              ? 'bg-indigo-950/20 border-indigo-500/50 shadow-lg shadow-indigo-500/5' 
                              : isDeleting
                                ? 'bg-rose-955/15 border-rose-500/40 shadow-lg shadow-rose-500/5'
                                : 'bg-slate-955/20 border-slate-900/80 hover:border-slate-800/80 hover:bg-slate-900/30'
                          }`}
                          id={`game-item-${game.id}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            {game.categoryBannerUrl ? (
                              <img 
                                src={game.categoryBannerUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80'} 
                                alt={game.name} 
                                className="w-12 h-8 object-cover rounded-lg border border-slate-800/50 shrink-0 select-none pointer-events-none"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.src = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80';
                                }}
                              />
                            ) : (
                              <div className="w-12 h-8 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center text-slate-600 shrink-0">
                                <Gamepad2 className="w-4 h-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-black text-white group-hover:text-cyan-400 transition-colors truncate">{game.name}</p>
                              <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                                <span className="text-[9px] text-slate-500 font-mono uppercase bg-slate-900 px-1.5 py-0.5 rounded border border-slate-850 truncate">ID: {game.id}</span>
                                <span className="text-[9px] text-slate-500 font-mono uppercase bg-slate-900 px-1.5 py-0.5 rounded border border-slate-850 truncate">{game.idFieldLabel}</span>
                              </div>
                            </div>
                          </div>

                          {/* Dynamic Action Zone: Swaps on delete click for beautiful validation */}
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <AnimatePresence mode="wait">
                              {isDeleting ? (
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.95, x: 10 }}
                                  animate={{ opacity: 1, scale: 1, x: 0 }}
                                  exit={{ opacity: 0, scale: 0.95, x: -10 }}
                                  className="flex items-center gap-2 bg-slate-950/80 border border-rose-900/40 p-1.5 rounded-xl"
                                >
                                  <span className="text-[8px] text-red-400 uppercase font-mono font-bold tracking-tight pl-1">Vaporize category & linked packages?</span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        store.deleteGame(game.id);
                                        setDeletingGameId(null);
                                        if (editingGameId === game.id) {
                                          setEditingGameId(null);
                                          setGameForm({
                                            id: '',
                                            name: '',
                                            categoryBannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
                                            categoryPhotoUrl: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=300&q=80',
                                            idFieldLabel: 'Player ID',
                                          });
                                        }
                                      }}
                                      className="px-2 py-1 bg-red-600 hover:bg-red-500 hover:scale-103 active:scale-97 text-white rounded-lg text-[9px] font-mono font-bold uppercase transition-all cursor-pointer"
                                    >
                                      Erase
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeletingGameId(null)}
                                      className="px-2 py-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:scale-103 active:scale-97 text-slate-300 rounded-lg text-[9px] font-mono font-bold uppercase transition-all cursor-pointer"
                                    >
                                      Abort
                                    </button>
                                  </div>
                                </motion.div>
                              ) : (
                                <motion.div 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="flex items-center gap-1.5"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingGameId(game.id);
                                      setGameForm({
                                        id: game.id,
                                        name: game.name,
                                        categoryBannerUrl: game.categoryBannerUrl || '',
                                        categoryPhotoUrl: game.categoryPhotoUrl || '',
                                        idFieldLabel: game.idFieldLabel,
                                      });
                                      
                                      // Lively scroll indicator cue to help the user locate the input form
                                      const setupHeading = document.getElementById('admin-subtab-catalog');
                                      if (setupHeading) {
                                        setupHeading.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                      }
                                    }}
                                    className={`p-2 rounded-xl border cursor-pointer hover:scale-110 active:scale-90 transition-all duration-200 ${
                                      isEditing
                                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/25 animate-pulse'
                                        : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-cyan-400 hover:bg-slate-900 hover:border-slate-800'
                                    }`}
                                    title="Edit Game Title"
                                    id={`btn-edit-game-${game.id}`}
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeletingGameId(game.id)}
                                    className="p-2 bg-slate-900/60 border border-slate-850 text-slate-400 hover:text-rose-400 hover:bg-rose-955/20 hover:border-rose-900/50 hover:scale-110 active:scale-90 rounded-xl cursor-pointer transition-all duration-200"
                                    title="Delete Game Category"
                                    id={`btn-delete-game-${game.id}`}
                                  >
                                    <Trash className="w-3.5 h-3.5 group-hover:rotate-6 transition-transform" />
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>          </div>

          {/* Create Packages */}
          <div className="p-6 rounded-3xl space-y-6 text-left glass-panel">
            <div>
              <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-5 h-5 text-purple-400" /> Spawn Diamond / UC store package
              </h3>
              <p className="text-xs text-slate-400">Load specific diamond chest bundles for Esports titles.</p>
            </div>

            <form onSubmit={handleAddPackage} className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <label className="text-[9px] text-slate-500 uppercase font-mono font-bold">Target Game Title</label>
                <select
                  value={pkgForm.gameId}
                  onChange={(e) => setPkgForm(prev => ({ ...prev, gameId: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900 border border-indigo-950 text-white rounded-lg"
                >
                  {games.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 text-xs">
                <label className="text-[9px] text-slate-500 uppercase font-mono font-bold">Package Bundle Name (e.g. 1000 Diamond pack)</label>
                <input
                  type="text"
                  placeholder="300 Diamonds + 25 Bonus"
                  value={pkgForm.name}
                  onChange={(e) => setPkgForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900 border border-indigo-955 rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div>
                  <label className="text-[8px] text-slate-500 uppercase">Base Price (₹)</label>
                  <input
                    type="number"
                    value={pkgForm.price}
                    onChange={(e) => setPkgForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                    className="w-full mt-1 p-2 bg-slate-900 border border-indigo-950 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-[8px] text-slate-500 uppercase">Discount price (₹)</label>
                  <input
                    type="number"
                    value={pkgForm.discountPrice}
                    onChange={(e) => setPkgForm(prev => ({ ...prev, discountPrice: Number(e.target.value) }))}
                    className="w-full mt-1 p-2 bg-slate-900 border border-indigo-950 rounded-lg text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full p-3 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Deploy Store Bundle
              </button>
            </form>
          </div>

          {/* Price Changer Control Center for All Games */}
          <div className="lg:col-span-2 p-6 sm:p-8 rounded-3xl space-y-6 text-left glass-panel">
            <div>
              <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Edit2 className="w-5 h-5 text-indigo-400" /> Game Top-Up Price & Discount Control
              </h3>
              <p className="text-xs text-slate-450 leading-relaxed font-sans mt-0.5">Instantly edit base prices, discount rates, and store packs for all active games.</p>
            </div>

            <div className="space-y-6">
              {games.map(game => {
                const gamePkgs = packages.filter(p => p.gameId === game.id);
                return (
                  <div key={game.id} className="p-4 bg-slate-950/40 border border-slate-900 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse"></span>
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">{game.name}</h4>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">ID: {game.id} • {gamePkgs.length} Packages</span>
                    </div>

                    {gamePkgs.length === 0 ? (
                      <p className="text-xs text-slate-500 font-mono py-2 italic">No active top-up packages deployed for this game category.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {gamePkgs.map(p => {
                          const isEditing = editingPkgId === p.id;
                          return (
                            <div key={p.id} className="p-3 bg-slate-900/40 border border-slate-950 rounded-xl flex flex-col justify-between gap-3 font-mono">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="text-xs text-slate-200 font-bold font-sans">{p.name}</p>
                                  <p className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">UNIT: {p.unitType || 'PACK'}</p>
                                </div>
                                <div className="text-right text-xs">
                                  <div className="text-cyan-400 font-bold">₹{p.price}</div>
                                  <div className="text-slate-500 text-[10px]">Discount: {p.discountPrice ? `₹${p.discountPrice}` : 'None'}</div>
                                </div>
                              </div>

                              {isEditing ? (
                                <div className="space-y-2 border-t border-slate-800/40 pt-2.5">
                                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                                    <div>
                                      <label className="text-slate-550 block mb-1">BASE PRICE (₹)</label>
                                      <input
                                        type="number"
                                        value={editPriceVal}
                                        onChange={(e) => setEditPriceVal(Number(e.target.value))}
                                        className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-slate-550 block mb-1">DISCOUNT PRICE (₹)</label>
                                      <input
                                        type="number"
                                        value={editDiscountVal}
                                        onChange={(e) => setEditDiscountVal(Number(e.target.value))}
                                        className="w-full p-2 bg-slate-950 border border-slate-800 rounded text-white"
                                        placeholder="0 to disable"
                                      />
                                    </div>
                                  </div>
                                  <div className="flex gap-1.5 justify-end text-[10px] uppercase font-sans">
                                    <button
                                      type="button"
                                      onClick={() => setEditingPkgId(null)}
                                      className="p-1 px-3 bg-slate-900 text-slate-400 hover:text-white rounded border border-slate-800 cursor-pointer transition-colors"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (editPriceVal <= 0) {
                                          alert('Base price must be greater than zero.');
                                          return;
                                        }
                                        store.editPackage({
                                          ...p,
                                          price: editPriceVal,
                                          discountPrice: editDiscountVal > 0 ? editDiscountVal : undefined
                                        });
                                        setEditingPkgId(null);
                                      }}
                                      className="p-1 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded cursor-pointer transition-colors"
                                    >
                                      Save Price
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex gap-1.5 justify-end border-t border-slate-950 pt-2 font-sans text-[10px]">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingPkgId(p.id);
                                      setEditPriceVal(p.price);
                                      setEditDiscountVal(p.discountPrice || 0);
                                    }}
                                    className="p-1 px-2.5 bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-cyan-400 hover:text-cyan-300 font-bold rounded flex items-center gap-1 cursor-pointer transition-all"
                                  >
                                    <Edit2 className="w-3 h-3" /> Edit Price
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (confirm(`Are you sure you want to delete "${p.name}"?`)) {
                                        store.deletePackage(p.id);
                                      }
                                    }}
                                    className="p-1 px-2.5 bg-rose-950/30 hover:bg-rose-950 border border-rose-950/50 text-rose-450 hover:text-rose-400 rounded flex items-center gap-1 cursor-pointer transition-all"
                                  >
                                    <Trash className="w-3 h-3" /> Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: Add and Manage Game Accounts for Buyers to Buy */}
      {activeAdminSubTab === 'add_accounts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="admin-subtab-add-accounts">
          
          {/* Column 1: Add Game Account Listing Form */}
          <div className={`lg:col-span-5 p-6 rounded-3xl space-y-6 text-left glass-panel transition-all duration-500 relative overflow-hidden ${
            editingListingId 
              ? 'border border-emerald-500/50 shadow-2xl shadow-emerald-500/10' 
              : 'border border-slate-900'
          }`}>
            {editingListingId && (
              <div className="absolute top-0 right-0 left-0 bg-emerald-500/10 border-b border-emerald-500/20 px-6 py-2.5 flex items-center justify-between text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest animate-pulse">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  Active Editing Game Account: #{editingListingId.toUpperCase()}
                </span>
                <button 
                  type="button" 
                  onClick={() => {
                    setEditingListingId(null);
                    setListingForm({
                      gameId: 'mlbb',
                      title: '',
                      description: '',
                      level: 50,
                      skinsCount: 20,
                      heroesCount: 15,
                      rank: 'Epic III',
                      price: 1500,
                      screenshots: [],
                      sellerName: 'ZRADX Admin',
                      sellerUid: 'admin-id-master',
                      status: 'active',
                      availableFeatures: [
                        "Full Email Access (Changeable Mail)",
                        "No 3rd Party Social Accounts Linked",
                        "Lifetime Direct Anti-Pullback Protection",
                        "Instant Log-in Credentials Handover"
                      ],
                      unavailableFeatures: [
                        "Premium/Epic Character Skins Available",
                        "Supercell / Moonton Secure Linked Info",
                        "Active Season Premium Battlepass"
                      ],
                    });
                  }}
                  className="text-slate-400 hover:text-slate-200 uppercase text-[9px] tracking-widest cursor-pointer hover:underline transition-all"
                >
                  Reset Form
                </button>
              </div>
            )}

            <div className={`transition-all duration-300 ${editingListingId ? 'pt-6' : ''}`}>
              <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="w-5 h-5 text-emerald-400" /> {editingListingId ? 'Update Game Account Details' : 'Publish Premium Game Account'}
              </h3>
              <p className="text-xs text-slate-400">
                {editingListingId ? 'Modifying account parameters and screen proof details for existing listing.' : 'Upload premium mobile / pc game accounts (MLBB, BGMI, COC, FF) directly to the marketplace.'}
              </p>
            </div>

            <form onSubmit={handleAddListing} className="space-y-4">
              
              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-slate-500 uppercase font-black">Target Game Group</label>
                <select
                  value={listingForm.gameId}
                  onChange={(e) => setListingForm(prev => ({ ...prev, gameId: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white font-sans outline-none focus:border-cyan-500/50 transition-all cursor-pointer"
                >
                  {games.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.id.toUpperCase()})
                    </option>
                  ))}
                  {/* Fallback to custom requested ones if not configured */}
                  {!games.some(g => g.id === 'mlbb') && <option value="mlbb">Mobile Legends: Bang Bang (MLBB)</option>}
                  {!games.some(g => g.id === 'bgmi') && <option value="bgmi">Battlegrounds Mobile India (BGMI)</option>}
                  {!games.some(g => g.id === 'coc') && <option value="coc">Clash of Clans (COC)</option>}
                  {!games.some(g => g.id === 'freefire') && <option value="freefire">Free Fire (FF)</option>}
                </select>
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-slate-500 uppercase font-black">Listing Headline / Title</label>
                <input
                  type="text"
                  placeholder="e.g. MLBB Account | 150 Skins | Mythical Immortal Rank"
                  value={listingForm.title}
                  onChange={(e) => setListingForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white font-sans outline-none focus:border-cyan-500/50 transition-all"
                  required
                />
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-slate-500 uppercase font-black">Account Narrative / Description</label>
                <textarea
                  placeholder="Detail high value collector skins, legendary heroes, max emblem level, rare achievements, or connected links security details..."
                  value={listingForm.description}
                  rows={3}
                  onChange={(e) => setListingForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white font-sans outline-none focus:border-cyan-500/50 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-xs font-mono">
                  <label className="text-slate-500 uppercase font-black">Level</label>
                  <input
                    type="number"
                    min={1}
                    value={listingForm.level}
                    onChange={(e) => setListingForm(prev => ({ ...prev, level: Number(e.target.value) }))}
                    className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white focus:border-cyan-500/50 outline-none font-sans"
                    required
                  />
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <label className="text-slate-500 uppercase font-black">Price (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={listingForm.price}
                    onChange={(e) => setListingForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                    className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-emerald-400 focus:border-emerald-500 font-bold outline-none font-sans"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1.5 text-xs font-mono">
                  <label className="text-slate-500 uppercase font-black">Skins</label>
                  <input
                    type="number"
                    min={0}
                    value={listingForm.skinsCount}
                    onChange={(e) => setListingForm(prev => ({ ...prev, skinsCount: Number(e.target.value) }))}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:border-cyan-500/50 outline-none font-sans"
                    required
                  />
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <label className="text-slate-500 uppercase font-black">Heroes</label>
                  <input
                    type="number"
                    min={0}
                    value={listingForm.heroesCount}
                    onChange={(e) => setListingForm(prev => ({ ...prev, heroesCount: Number(e.target.value) }))}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:border-cyan-500/50 outline-none font-sans"
                    required
                  />
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <label className="text-slate-500 uppercase font-black">Rank Tier</label>
                  <input
                    type="text"
                    placeholder="e.g. Conqueror"
                    value={listingForm.rank}
                    onChange={(e) => setListingForm(prev => ({ ...prev, rank: e.target.value }))}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:border-cyan-500/50 outline-none font-sans"
                    required
                  />
                </div>
              </div>

              {/* Status Option picker for new or edited game account listing */}
              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-slate-500 uppercase font-black">Default Status Option</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setListingForm(prev => ({ ...prev, status: 'active' }))}
                    className={`p-2.5 rounded-lg text-[11px] font-mono font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                      listingForm.status !== 'sold'
                        ? 'bg-emerald-950/45 text-emerald-400 border-emerald-500/50 shadow-md shadow-emerald-500/5'
                        : 'bg-slate-900/60 border-slate-800 text-slate-550 hover:text-slate-350'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" /> Available (Live)
                  </button>
                  <button
                    type="button"
                    onClick={() => setListingForm(prev => ({ ...prev, status: 'sold' }))}
                    className={`p-2.5 rounded-lg text-[11px] font-mono font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                      listingForm.status === 'sold'
                        ? 'bg-rose-950/30 text-rose-455 border-rose-900/40 shadow-md shadow-rose-900/5'
                        : 'bg-slate-900/60 border-slate-800 text-slate-550 hover:text-slate-350'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" /> Unavailable (Sold)
                  </button>
                </div>
              </div>

              {/* Toggle list for Premium Features availability */}
              <div className="space-y-2.5 p-4 rounded-2xl bg-slate-950/40 border border-slate-900 text-left">
                <div className="flex items-center justify-between border-b border-slate-905 pb-2 mb-2">
                  <div>
                    <span className="text-[10px] uppercase font-mono font-black text-slate-400">Account Features Checklist</span>
                    <p className="text-[9px] text-slate-500 font-sans">Toggle features as available or unavailable for the buyer to inspect.</p>
                  </div>
                  <span className="text-[8px] font-mono text-cyan-400 uppercase tracking-widest bg-cyan-950/40 border border-cyan-900/50 px-1.5 py-0.5 rounded">
                    CONFIG MATRIX
                  </span>
                </div>
                
                <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1 scrollbar-thin">
                  {DEFAULT_FEATURES_LIST.map((feature, idx) => {
                    const isAvailable = listingForm.availableFeatures?.includes(feature) ?? false;
                    const isUnavailable = listingForm.unavailableFeatures?.includes(feature) ?? false;
                    
                    const toggleFeature = (status: 'avail' | 'unavail') => {
                      let availList = [...(listingForm.availableFeatures || [])];
                      let unavailList = [...(listingForm.unavailableFeatures || [])];
                      
                      if (status === 'avail') {
                        if (!availList.includes(feature)) {
                          availList.push(feature);
                        }
                        unavailList = unavailList.filter(f => f !== feature);
                      } else {
                        if (!unavailList.includes(feature)) {
                          unavailList.push(feature);
                        }
                        availList = availList.filter(f => f !== feature);
                      }
                      
                      setListingForm(prev => ({
                        ...prev,
                        availableFeatures: availList,
                        unavailableFeatures: unavailList
                      }));
                    };

                    return (
                      <div key={idx} className="flex items-center justify-between gap-3 p-1 border-b border-slate-900/20 last:border-b-0">
                        <span className="text-[10px] text-slate-350 truncate font-sans max-w-[185px]">{feature}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleFeature('avail')}
                            className={`p-1 px-2 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 select-none ${
                              isAvailable
                                ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/30'
                                : 'bg-slate-900/60 text-slate-500 border border-transparent hover:text-slate-350'
                            }`}
                          >
                            <Check className="w-2.5 h-2.5" /> Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFeature('unavail')}
                            className={`p-1 px-2 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 select-none ${
                              isUnavailable
                                ? 'bg-rose-950/30 text-rose-450 border border-rose-900/40'
                                : 'bg-slate-900/60 text-slate-500 border border-transparent hover:text-slate-350'
                            }`}
                          >
                            <X className="w-2.5 h-2.5" /> No
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Upload Image Option */}
              <div className="space-y-1.5 text-xs font-mono">
                <label className="text-slate-500 uppercase font-black">Proof Picture / Screenshot</label>
                
                {listingForm.screenshots.length > 0 ? (
                  <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img 
                        src={listingForm.screenshots[0]} 
                        alt="Screenshot Preview" 
                        className="w-16 h-10 object-cover rounded-lg border border-slate-800 shrink-0" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Screenshot Attached</p>
                        <p className="text-[9px] text-slate-500">Ready for catalog publication</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setListingForm(prev => ({ ...prev, screenshots: [] }))}
                      className="p-1.5 bg-slate-900 hover:bg-rose-950/30 border border-slate-850 hover:border-rose-900/40 text-slate-400 hover:text-rose-450 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setListingDragActive(true); }}
                    onDragLeave={() => setListingDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setListingDragActive(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleListingFile(file);
                    }}
                    onClick={() => document.getElementById('listing-screenshot-picker')?.click()}
                    className={`border border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
                      listingDragActive 
                        ? 'border-emerald-500 bg-emerald-950/20' 
                        : 'border-slate-800 hover:border-emerald-500/40 bg-slate-900/60'
                    }`}
                  >
                    <input
                      id="listing-screenshot-picker"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleListingFile(file);
                      }}
                    />
                    <Upload className="w-5 h-5 text-slate-500" />
                    <div>
                      <p className="text-[10.5px] text-slate-300 font-sans font-medium">
                        Drag & drop screenshot proof, or <span className="text-emerald-400 font-bold hover:underline">browse</span>
                      </p>
                      <p className="text-[8.5px] text-slate-500 uppercase mt-0.5 font-mono">PNG, JPG, JPEG (Max 1.5MB)</p>
                    </div>
                  </div>
                )}
                {listingFileError && (
                  <p className="text-[9px] text-rose-450 italic mt-1 font-mono">{listingFileError}</p>
                )}
              </div>

              <div className="flex gap-2">
                {editingListingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingListingId(null);
                      setListingForm({
                        gameId: 'mlbb',
                        title: '',
                        description: '',
                        level: 50,
                        skinsCount: 20,
                        heroesCount: 15,
                        rank: 'Epic III',
                        price: 1500,
                        screenshots: [],
                        sellerName: 'ZRADX Admin',
                        sellerUid: 'admin-id-master',
                        status: 'active',
                        availableFeatures: [
                          "Full Email Access (Changeable Mail)",
                          "No 3rd Party Social Accounts Linked",
                          "Lifetime Direct Anti-Pullback Protection",
                          "Instant Log-in Credentials Handover"
                        ],
                        unavailableFeatures: [
                          "Premium/Epic Character Skins Available",
                          "Supercell / Moonton Secure Linked Info",
                          "Active Season Premium Battlepass"
                        ],
                      });
                    }}
                    className="flex-1 p-3 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-all active:scale-97"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className={`p-3 text-white text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-all active:scale-97 ${
                    editingListingId ? 'flex-[2] bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-500/10' : 'w-full bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/10'
                  }`}
                >
                  {editingListingId ? 'Save Listing Changes' : 'Publish Account to Market'}
                </button>
              </div>
            </form>
          </div>

          {/* Column 2: Admin Added Account Catalog list */}
          <div className="lg:col-span-7 p-6 rounded-3xl space-y-6 text-left border border-slate-900 bg-slate-950/20 glass-panel">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Gamepad2 className="w-5 h-5 text-indigo-400" /> Active Account Inventory ({listings.length})
                </h3>
                <p className="text-xs text-slate-400">View and administer published premium gamer account stock.</p>
              </div>
              <span className="text-[9px] text-emerald-400 font-mono uppercase bg-emerald-950 border border-emerald-900/50 px-2 py-0.5 rounded-md">Live stock</span>
            </div>

            {/* Quick Game Category Filter Pill Bar */}
            <div className="flex flex-wrap gap-1.5 border-b border-slate-900/50 pb-3">
              <button
                onClick={() => setListingsFilter('all')}
                className={`p-1.5 px-3 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                  listingsFilter === 'all'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-900 text-slate-400 border border-slate-850 hover:text-white'
                }`}
              >
                All Games ({listings.length})
              </button>
              {['mlbb', 'bgmi', 'coc', 'freefire'].map(gid => {
                const count = listings.filter(l => l.gameId === gid).length;
                return (
                  <button
                    key={gid}
                    onClick={() => setListingsFilter(gid)}
                    className={`p-1.5 px-3 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                      listingsFilter === gid
                        ? 'bg-cyan-600 text-white font-bold'
                        : 'bg-slate-900 text-slate-400 border border-slate-850 hover:text-white'
                    }`}
                  >
                    {gid.toUpperCase()} ({count})
                  </button>
                );
              })}
            </div>

            {/* Listings Inventory Grid */}
            {listings.filter(l => listingsFilter === 'all' || l.gameId === listingsFilter).length === 0 ? (
              <p className="text-xs text-slate-600 font-mono text-center py-16 italic border border-dashed border-slate-900 rounded-2xl bg-slate-950/10">
                No active gamer accounts found in your inventory filter.
              </p>
            ) : (
              <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1 scrollbar-thin">
                <AnimatePresence initial={false}>
                  {listings
                    .filter(l => listingsFilter === 'all' || l.gameId === listingsFilter)
                    .map(listing => {
                      const isDeleting = deletingListingId === listing.id;
                      const isEditing = editingListingId === listing.id;

                      return (
                        <motion.div 
                          key={listing.id}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, x: -30 }}
                          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                          className={`group p-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border transition-all duration-300 relative overflow-hidden ${
                            isEditing 
                              ? 'bg-emerald-950/20 border-emerald-500/50 shadow-lg shadow-emerald-500/5'
                              : isDeleting
                                ? 'bg-rose-950/15 border-rose-500/40 shadow-lg shadow-rose-500/5'
                                : 'bg-slate-950/40 border-slate-900 hover:border-slate-850'
                          }`}
                        >
                          <div className="flex items-start gap-4 min-w-0 flex-1">
                            {/* Listing Screenshot proof thumbnail */}
                            <div className="w-16 h-10 rounded-lg overflow-hidden border border-slate-900 bg-neutral-900 shrink-0 select-none pointer-events-none relative">
                              <img 
                                src={listing.screenshots && listing.screenshots[0] ? listing.screenshots[0] : 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80'} 
                                alt={listing.title} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[7.5px] font-mono uppercase bg-indigo-950 text-indigo-300 border border-indigo-900/50 px-1 py-0.5 rounded">
                                  {listing.gameId.toUpperCase()}
                                </span>
                                <span className={`text-[7.5px] font-mono uppercase px-1 py-0.5 rounded border ${
                                  listing.status === 'sold' 
                                    ? 'bg-slate-900 border-slate-850 text-slate-500' 
                                    : 'bg-emerald-950 border-emerald-950/50 text-emerald-400'
                                }`}>
                                  {listing.status === 'sold' ? 'Sold' : 'Available'}
                                </span>
                              </div>
                              <h4 className="text-xs font-bold text-white truncate mt-1">{listing.title}</h4>
                              
                              <p className="text-[9.5px] text-slate-400 font-mono mt-0.5">
                                Lvl {listing.level} • {listing.skinsCount} Skins • {listing.heroesCount} Heroes • {listing.rank}
                              </p>

                              {/* Features Checklist List displaying Available vs Unavailable parameters */}
                              {( (listing.availableFeatures && listing.availableFeatures.length > 0) || (listing.unavailableFeatures && listing.unavailableFeatures.length > 0) ) && (
                                <div className="mt-3 space-y-1.5 border-t border-slate-900/60 pt-2 flex flex-col gap-1 text-[8.5px]">
                                  {listing.availableFeatures && listing.availableFeatures.length > 0 && (
                                    <div className="flex items-start flex-wrap gap-1">
                                      <span className="text-[7.5px] font-mono font-extrabold text-emerald-400 uppercase tracking-widest shrink-0 mt-[1.5px] mr-1">Available:</span>
                                      {listing.availableFeatures.map((f, i) => (
                                        <span key={i} className="inline-flex items-center gap-0.5 text-slate-300 border border-emerald-950/70 bg-emerald-950/20 rounded px-1 py-0.5 leading-none font-medium">
                                          <Check className="w-2 h-2 text-emerald-400 shrink-0" /> {f}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  {listing.unavailableFeatures && listing.unavailableFeatures.length > 0 && (
                                    <div className="flex items-start flex-wrap gap-1">
                                      <span className="text-[7.5px] font-mono font-extrabold text-rose-400 uppercase tracking-widest shrink-0 mt-[1.5px] mr-1">Unavailable:</span>
                                      {listing.unavailableFeatures.map((f, i) => (
                                        <span key={i} className="inline-flex items-center gap-0.5 text-slate-500 border border-slate-900 bg-slate-950/40 rounded px-1 py-0.5 leading-none font-medium line-through decoration-slate-650">
                                          <X className="w-1.5 h-1.5 text-rose-450 shrink-0" /> {f}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Level 2 zone: Price & lively confirmation swap */}
                          <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                            <span className="text-[12px] font-mono font-black text-emerald-400">₹{listing.price}</span>

                            <div className="flex items-center gap-1">
                              <AnimatePresence mode="wait">
                                {isDeleting ? (
                                  <motion.div 
                                    initial={{ opacity: 0, scale: 0.95, x: 10 }}
                                    animate={{ opacity: 1, scale: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, x: -10 }}
                                    className="flex items-center gap-2 bg-slate-950/80 border border-red-900/40 p-1 rounded-xl"
                                  >
                                    <span className="text-[8px] text-red-400 uppercase font-mono font-bold tracking-tight pl-1">Vaporize listing & linked buys?</span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          store.deleteListing(listing.id);
                                          setDeletingListingId(null);
                                          if (editingListingId === listing.id) {
                                            setEditingListingId(null);
                                            setListingForm({
                                              gameId: 'mlbb',
                                              title: '',
                                              description: '',
                                              level: 50,
                                              skinsCount: 20,
                                              heroesCount: 15,
                                              rank: 'Epic III',
                                              price: 1500,
                                              screenshots: [],
                                              sellerName: 'ZRADX Admin',
                                              sellerUid: 'admin-id-master',
                                              status: 'active',
                                              availableFeatures: [
                                                "Full Email Access (Changeable Mail)",
                                                "No 3rd Party Social Accounts Linked",
                                                "Lifetime Direct Anti-Pullback Protection",
                                                "Instant Log-in Credentials Handover"
                                              ],
                                              unavailableFeatures: [
                                                "Premium/Epic Character Skins Available",
                                                "Supercell / Moonton Secure Linked Info",
                                                "Active Season Premium Battlepass"
                                              ],
                                            });
                                          }
                                        }}
                                        className="px-2 py-1 bg-gradient-to-r from-red-650 to-pink-650 hover:from-red-600 hover:to-pink-600 hover:scale-103 active:scale-97 text-white rounded-lg text-[9px] font-mono font-black uppercase transition-all cursor-pointer"
                                      >
                                        Erase
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeletingListingId(null)}
                                        className="px-2 py-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:scale-103 active:scale-97 text-slate-300 rounded-lg text-[9px] font-mono font-bold uppercase transition-all cursor-pointer"
                                      >
                                        Abort
                                      </button>
                                    </div>
                                  </motion.div>
                                ) : (
                                  <motion.div 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex items-center gap-1"
                                  >
                                    {/* Direct live availability quick toggle options */}
                                    <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-850 p-1 rounded-xl mr-2 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const updatedListing = { ...listing, status: 'active' as const };
                                          store.editListing(updatedListing);
                                          setListings(store.getListings());
                                        }}
                                        className={`px-2 py-0.5 rounded-md text-[8.5px] font-mono font-black uppercase tracking-tight transition-all cursor-pointer ${
                                          listing.status !== 'sold'
                                            ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-500/30'
                                            : 'text-slate-500 hover:text-slate-300 bg-transparent border border-transparent'
                                        }`}
                                        title="Mark Game Account Live & Available"
                                      >
                                        Available
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const updatedListing = { ...listing, status: 'sold' as const };
                                          store.editListing(updatedListing);
                                          setListings(store.getListings());
                                        }}
                                        className={`px-2 py-0.5 rounded-md text-[8.5px] font-mono font-black uppercase tracking-tight transition-all cursor-pointer ${
                                          listing.status === 'sold'
                                            ? 'bg-rose-950/40 text-rose-450 border border-rose-900/35'
                                            : 'text-slate-500 hover:text-slate-300 bg-transparent border border-transparent'
                                        }`}
                                        title="Mark Game Account Sold & Unavailable"
                                      >
                                        Unavailable
                                      </button>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingListingId(listing.id);
                                        setListingForm({
                                          gameId: listing.gameId,
                                          title: listing.title,
                                          description: listing.description || '',
                                          level: listing.level,
                                          skinsCount: listing.skinsCount,
                                          heroesCount: listing.heroesCount,
                                          rank: listing.rank,
                                          price: listing.price,
                                          screenshots: listing.screenshots || [],
                                          sellerName: listing.sellerName,
                                          sellerUid: listing.sellerUid,
                                          availableFeatures: listing.availableFeatures || [
                                            "Full Email Access (Changeable Mail)",
                                            "No 3rd Party Social Accounts Linked",
                                            "Lifetime Direct Anti-Pullback Protection",
                                            "Instant Log-in Credentials Handover"
                                          ],
                                          unavailableFeatures: listing.unavailableFeatures || [
                                            "Premium/Epic Character Skins Available",
                                            "Supercell / Moonton Secure Linked Info",
                                            "Active Season Premium Battlepass"
                                          ],
                                        });

                                        // Smooth scroll to add account layout form
                                        const formLayout = document.getElementById('admin-subtab-add-accounts');
                                        if (formLayout) {
                                          formLayout.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                        }
                                      }}
                                      className={`p-1.5 rounded-xl border cursor-pointer hover:scale-110 active:scale-90 transition-all duration-200 ${
                                        isEditing
                                          ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/25 animate-pulse'
                                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-emerald-400 hover:bg-slate-900/90'
                                      }`}
                                      title="Edit Game Account Details"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeletingListingId(listing.id)}
                                      className="p-1.5 bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 hover:border-rose-905/30 hover:scale-110 active:scale-90 rounded-xl cursor-pointer transition-all duration-200"
                                      title="Delete Game Account"
                                    >
                                      <Trash className="w-3.5 h-3.5" />
                                    </button>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: Account Marketplace Listings Approval Room */}
      {activeAdminSubTab === 'listings' && (
        <div className="p-6 sm:p-8 rounded-3xl text-left animate-fade-in glass-panel" id="admin-subtab-listings">
          <div className="mb-6">
            <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <CheckSquare className="w-5 h-5 text-amber-400" /> Gamer Account Submissions
            </h3>
            <p className="text-xs text-slate-400">Validate skin counts, screens, and pricing prior to listing deployment.</p>
          </div>

          {listings.filter(l => l.status === 'pending').length === 0 ? (
            <p className="text-xs text-slate-500 py-12 border border-dashed border-slate-900 rounded-2xl text-center">No pending account submissions awaiting validation.</p>
          ) : (
            <div className="space-y-6">
              {listings.filter(l => l.status === 'pending').map(listing => (
                <div key={listing.id} className="p-5 bg-slate-900/60 border border-slate-900 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <span className="p-0.5 px-2 bg-amber-950 border border-amber-500/50 text-amber-400 text-[8px] font-mono rounded font-bold uppercase block w-max mb-1">
                        PENDING AUDIT
                      </span>
                      <h4 className="text-sm font-bold text-white">{listing.title}</h4>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">Submitted by @{listing.sellerName} ({listing.gameId.toUpperCase()})</p>
                    </div>

                    <div className="text-right select-none font-mono">
                      <span className="text-cyan-400 font-black text-sm block">₹{listing.price}</span>
                      <span className="text-[9px] text-slate-500">Suggested Cost</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-sans">{listing.description}</p>

                  <div className="grid grid-cols-4 gap-2 font-mono text-center text-xs">
                    <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-900">
                      <span className="block text-[8px] text-slate-500">LEVEL</span>
                      <strong className="text-indigo-300">{listing.level}</strong>
                    </div>
                    <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-900">
                      <span className="block text-[8px] text-slate-500">SKINS</span>
                      <strong className="text-cyan-400">{listing.skinsCount}</strong>
                    </div>
                    <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-900">
                      <span className="block text-[8px] text-slate-500">HEROES</span>
                      <strong className="text-purple-400">{listing.heroesCount}</strong>
                    </div>
                    <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-900">
                      <span className="block text-[8px] text-slate-500">RANK</span>
                      <strong className="text-amber-400">{listing.rank}</strong>
                    </div>
                  </div>

                  {/* Listing Screenshots Preview & Upload Option */}
                  <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl space-y-2 mt-2">
                    <span className="text-[9px] text-indigo-300 font-mono uppercase font-black block">Listing Screenshot Proof</span>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      {listing.screenshots && listing.screenshots[0] && (
                        <div className="w-full sm:w-40 aspect-video rounded-lg overflow-hidden border border-slate-900 bg-neutral-900 shadow">
                          <img src={listing.screenshots[0]} alt="Screenshot proof" className="w-full h-full object-cover" />
                        </div>
                      )}
                      
                      <div className="space-y-1">
                        <label className="flex items-center gap-1.5 p-1.5 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-lg text-[11px] font-sans font-bold cursor-pointer transition-all w-max shadow">
                          <Upload className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Upload Admin Cust. Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (file.size > 1.5 * 1024 * 1024) {
                                alert('Image must be under 1.5 MB for local database storage.');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                if (event.target?.result && typeof event.target.result === 'string') {
                                  store.updateListingScreenshot(listing.id, [event.target.result]);
                                  setListings(store.getListings());
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                            className="hidden"
                          />
                        </label>
                        <p className="text-[8px] text-slate-500 font-mono">Replaces image prior to marketplace approvals.</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2 border-t border-slate-900/60">
                    <button
                      onClick={() => handleListingVerification(listing.id, 'rejected')}
                      className="p-2 px-6 bg-red-950 hover:bg-red-900 text-red-200 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Reject Submission
                    </button>
                    <button
                      onClick={() => handleListingVerification(listing.id, 'active')}
                      className="p-2 px-6 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-black rounded-lg transition-all cursor-pointer shadow-md shadow-emerald-500/10"
                    >
                      Approve & List Live
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Active/Published Listings Section where Admin can update any published listing screenshot */}
          <div className="mt-10 pt-8 border-t border-slate-900/60 space-y-6">
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Gamepad2 className="w-4 h-4 text-indigo-400" /> Active Marketplace Listings
              </h3>
              <p className="text-xs text-slate-400">View and upload updated screen proofs or replace screenshot images for live/approved gamer accounts across all games.</p>
            </div>

            {listings.filter(l => l.status === 'active').length === 0 ? (
              <p className="text-xs text-slate-500 py-6 border border-dashed border-slate-900 rounded-2xl text-center">No active/published listings in the market.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {listings.filter(l => l.status === 'active').map(listing => (
                  <div key={listing.id} className="p-4 bg-slate-900/40 border border-slate-950 rounded-2xl flex flex-col justify-between gap-3 font-mono text-xs">
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className="p-0.5 px-2 bg-emerald-950 border border-emerald-500/50 text-emerald-400 text-[8px] rounded font-bold uppercase block w-max">
                          {listing.gameId.toUpperCase()} • LIVE
                        </span>
                        <h4 className="text-sm font-bold text-white font-sans mt-1">{listing.title}</h4>
                        <p className="text-[10px] text-slate-500">By @{listing.sellerName} • Lvl {listing.level} • Rank: {listing.rank}</p>
                      </div>
                      <div className="text-right text-cyan-400 font-bold text-sm">₹{listing.price}</div>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-950/40 p-2.5 rounded-xl border border-slate-950/60">
                      {listing.screenshots && listing.screenshots[0] && (
                        <img src={listing.screenshots[0]} alt="Screenshot preview" className="w-[84px] aspect-video object-cover rounded border border-slate-950 bg-neutral-900" />
                      )}
                      
                      <div className="space-y-1">
                        <label className="flex items-center gap-1 p-1 px-2.5 bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-[10px] font-sans text-cyan-400 hover:text-cyan-300 rounded font-black cursor-pointer transition-all w-max shadow">
                          <Upload className="w-3 h-3" />
                          <span>Replace Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (file.size > 1.5 * 1024 * 1024) {
                                alert('Image must be under 1.5 MB.');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                if (event.target?.result && typeof event.target.result === 'string') {
                                  store.updateListingScreenshot(listing.id, [event.target.result]);
                                  setListings(store.getListings());
                                  alert('Successfully uploaded and updated screenshot for active listing!');
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                            className="hidden"
                          />
                        </label>
                        <p className="text-[8px] text-slate-500 font-sans">Upload proof/cover art</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 4: Process and view all marketplace orders */}
      {activeAdminSubTab === 'orders' && (
        <div className="p-6 sm:p-8 rounded-3xl text-left animate-fade-in glass-panel" id="admin-subtab-orders">
          <div className="mb-6">
            <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-5 h-5 text-pink-400" /> Global Order logs
            </h3>
            <p className="text-xs text-slate-400">Change fulfillment logs, trigger refunds or confirm manual diamond topups.</p>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-slate-500 py-12 border border-dashed border-slate-900 rounded-2xl text-center font-mono">No customer billing records found in local store ledger.</p>
          ) : (
            <div className="space-y-4 font-mono">
              {orders.map(order => (
                <div key={order.id} className="p-4 bg-slate-900/60 border border-slate-950 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                  <div className="text-left space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-white text-sm">{order.packageName || order.listingTitle}</strong>
                      <span className="text-[8px] font-black tracking-wider bg-indigo-950 text-indigo-400 border border-indigo-900/40 px-1.5 py-0.5 rounded uppercase font-mono">
                        {order.type}
                      </span>
                      <span className="text-[8px] font-mono text-slate-500">#{order.id.slice(6, 16).toUpperCase()}</span>
                    </div>
                    <p className="text-[10px] text-slate-450">Customer Email: <span className="text-slate-300">@{order.userEmail}</span></p>
                    {order.targetPlayerId && (
                      <p className="text-[10px] text-cyan-400 font-bold font-mono">Player/Dest ID: {order.targetPlayerId}</p>
                    )}
                    <span className="text-[8px] text-slate-600 block">{new Date(order.createdAt).toLocaleString()}</span>
                  </div>

                  {/* Payment Verification Attachment Preview */}
                  <div className="w-full md:w-auto flex items-center gap-2.5 bg-slate-950/40 p-2.5 border border-indigo-950/30 rounded-xl">
                    {order.paymentScreenshot ? (
                      <div className="flex items-center gap-3">
                        <div 
                          onClick={() => setSelectedScreenshotOrder(order)}
                          className="relative group cursor-pointer overflow-hidden rounded-lg border border-indigo-950 bg-slate-950 p-0.5 transition-all w-24 h-14 flex items-center justify-center shrink-0"
                        >
                          <img 
                            src={order.paymentScreenshot} 
                            alt="Receipt proof" 
                            className="w-full h-full object-cover rounded opacity-75 group-hover:opacity-100 transition-opacity" 
                          />
                          <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-205">
                            <span className="text-[8px] font-semibold text-cyan-400 bg-slate-950/90 border border-cyan-500/20 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">Inspect 🔍</span>
                          </div>
                        </div>
                        <div className="text-left space-y-0.5">
                          <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full uppercase font-black tracking-wider inline-block">PROOF ATTACHED</span>
                          <p className="text-[9px] text-slate-450 leading-snug">Click image thumbnail to verify digital transactions.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-slate-550 py-1 px-2">
                        <span className="text-lg">📷</span>
                        <div className="text-left">
                          <span className="text-[8px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded uppercase font-black inline-block">NO PROOF</span>
                          <p className="text-[9px] text-slate-600">No screenshot receipt uploaded for this order ledger.</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between md:justify-end w-full md:w-auto shrink-0 md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-indigo-950/30 gap-4 items-center">
                    <div className="text-left md:text-right">
                      <span className="text-cyan-400 font-bold block text-sm">₹{order.pricePaid.toFixed(2)}</span>
                      <span className={`text-[8.5px] uppercase font-bold p-0.5 px-2 rounded font-sans tracking-wide inline-block ${
                        order.status === 'completed'
                          ? 'text-emerald-400 bg-emerald-950/50'
                          : order.status === 'pending'
                          ? 'text-amber-400 bg-amber-950/50'
                          : 'text-slate-400 bg-slate-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>

                    <div className="flex gap-1.5">
                      {order.status !== 'completed' && (
                        <button
                          onClick={() => handleOrderStatusToggle(order.id, 'completed')}
                          className="p-1 px-2.5 bg-emerald-950 text-emerald-400 hover:text-white rounded text-[9px] font-black cursor-pointer"
                        >
                          FULFILL
                        </button>
                      )}
                      {order.status !== 'refunded' && (
                        <button
                          onClick={() => handleOrderStatusToggle(order.id, 'refunded')}
                          className="p-1 px-2.5 bg-red-950 text-red-400 hover:text-white rounded text-[9px] font-black cursor-pointer"
                        >
                          REFUND
                        </button>
                      )}

                      {order.status === 'completed' ? (
                        confirmDeleteId === order.id ? (
                          <div className="flex gap-1 items-center bg-rose-950/40 p-0.5 px-1.5 border border-rose-500/30 rounded animate-pulse">
                            <span className="text-[8px] font-black text-rose-400 mr-1 uppercase">DELETE?</span>
                            <button
                              onClick={() => {
                                handleDeleteOrder(order.id);
                                setConfirmDeleteId(null);
                              }}
                              className="p-0.5 px-2 bg-red-650 hover:bg-red-700 text-white rounded text-[8px] font-black cursor-pointer uppercase font-sans"
                            >
                              YES
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="p-0.5 px-2 bg-slate-805 hover:bg-slate-700 text-slate-350 rounded text-[8px] font-bold cursor-pointer uppercase font-sans"
                            >
                              NO
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(order.id)}
                            className="p-1 px-2.5 bg-rose-950/20 text-rose-450 border border-rose-500/20 hover:bg-rose-950 hover:text-rose-400 rounded text-[9px] font-black cursor-pointer flex items-center gap-1"
                            title="Delete completed order ledger record"
                          >
                            <Trash className="w-2.5 h-2.5" /> DELETE
                          </button>
                        )
                      ) : (
                        <button
                          disabled
                          className="p-1 px-2.5 bg-slate-900 border border-slate-900 text-slate-600 rounded text-[9px] font-bold flex items-center gap-1 cursor-not-allowed opacity-40"
                          title="Fulfill order as 'Successful' first to delete it"
                        >
                          <Trash className="w-2.5 h-2.5" /> DELETE (FULFILL FIRST)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 5: User administration, balances, verification toggling */}
      {activeAdminSubTab === 'users' && (
        <div className="p-6 sm:p-8 rounded-3xl text-left animate-fade-in glass-panel" id="admin-subtab-users">
          <div className="mb-6">
            <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-5 h-5 text-blue-400" /> Gamer Account Ledgers
            </h3>
            <p className="text-xs text-slate-400">Toggle Verified Seller status, administer wallet funds and edit gamers role profiles.</p>
          </div>

          <div className="space-y-4 font-mono">
            {users.map(u => (
              <div key={u.uid} className="p-4 bg-slate-900 border border-slate-950 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <strong className="text-white">@{u.displayName}</strong>
                    <span className="text-[10px] text-indigo-400 uppercase font-bold">({u.role})</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">UID: {u.uid.slice(0, 10)}... • Email: {u.email}</p>
                  <p className="text-[10px] mt-0.5">
                    Verified Seller: {' '}
                    <strong className={u.isVerifiedSeller ? 'text-emerald-400' : 'text-slate-500'}>
                      {u.isVerifiedSeller ? 'ACTIVE BADGE' : 'NONE'}
                    </strong>
                  </p>
                </div>

                <div className="flex gap-3 justify-end items-center w-full sm:w-auto">
                  <div className="text-right pr-2">
                    <span className="text-cyan-400 text-sm font-bold block">₹{u.walletBalance.toFixed(2)}</span>
                    <span className="text-[8px] text-slate-500">Wallet balance</span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    <button
                      onClick={() => handleToggleVerifiedSellerBadge(u.uid)}
                      className={`p-1.5 px-3 rounded text-[9px] font-bold uppercase transition-colors cursor-pointer ${
                        u.isVerifiedSeller
                          ? 'bg-amber-950 text-amber-400 hover:text-white'
                          : 'bg-emerald-950 text-emerald-400 hover:text-white'
                      }`}
                    >
                      {u.isVerifiedSeller ? 'Strip badge' : 'Verify Seller'}
                    </button>

                    <button
                      onClick={() => {
                        const amount = parseFloat(prompt('Enter funds to manually credit user balance (₹):', '500'));
                        if (!isNaN(amount)) {
                          handleAddDemoUserFunds(u.uid, amount);
                        }
                      }}
                      className="p-1.5 px-3 bg-slate-950 hover:bg-slate-800 border border-slate-850 rounded text-[9px] font-bold uppercase text-slate-300 transition-colors cursor-pointer"
                    >
                      +₹ Fund User
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 6: Customer Service Support Ticket Arbitration & Replies */}
      {activeAdminSubTab === 'tickets' && (
        <div className="p-6 sm:p-8 rounded-3xl text-left animate-fade-in glass-panel" id="admin-subtab-tickets">
          <div className="mb-6 flex justify-between items-center flex-wrap gap-4">
            <div>
              <h3 className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-5 h-5 text-emerald-400" /> Customer Support Tickets
              </h3>
              <p className="text-xs text-slate-400">Review reported purchase disputes, account discrepancies, and submit response cords.</p>
            </div>
          </div>

          <div className="space-y-6 font-mono">
            {tickets.length === 0 ? (
              <p className="text-xs text-slate-600 border border-dashed border-slate-900 p-8 rounded-2xl text-center">No customer support tickets registered in database.</p>
            ) : (
              <AnimatePresence initial={false}>
                {tickets.map(ticket => {
                  const isDeleting = deletingTicketId === ticket.id;

                  return (
                    <motion.div 
                      key={ticket.id} 
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -20 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className={`p-5 rounded-2xl space-y-4 text-xs border transition-all duration-300 relative overflow-hidden ${
                        isDeleting 
                          ? 'bg-rose-950/15 border-rose-500/40 shadow-lg shadow-rose-500/5'
                          : 'bg-slate-905 bg-slate-900 border-slate-950'
                      }`}
                    >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-2.5">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Ticket ID:</span>{' '}
                      <strong className="text-cyan-400">#{ticket.id.toUpperCase()}</strong>
                      <span className="text-[10px] text-slate-500 ml-2">({new Date(ticket.createdAt).toLocaleDateString()})</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] text-slate-500 uppercase font-black">STAMP:</span>
                        <select
                          value={ticket.status}
                          onChange={(e) => store.updateTicketStatus(ticket.id, e.target.value as any)}
                          className="p-1.5 bg-slate-950 text-slate-200 border border-slate-800 rounded text-[9px] font-bold uppercase cursor-pointer"
                        >
                          <option value="open">Open</option>
                          <option value="processing">Processing</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1">
                        <AnimatePresence mode="wait">
                          {isDeleting ? (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95, x: 10 }}
                              animate={{ opacity: 1, scale: 1, x: 0 }}
                              exit={{ opacity: 0, scale: 0.95, x: -10 }}
                              className="flex items-center gap-1.5 bg-slate-950/90 border border-rose-950 p-1 rounded-xl"
                            >
                              <span className="text-[8px] text-red-400 uppercase font-mono font-bold tracking-tight pl-1.55">Purge ticket?</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    store.deleteTicket(ticket.id);
                                    setDeletingTicketId(null);
                                  }}
                                  className="px-2 py-0.5 bg-gradient-to-r from-red-650 to-pink-650 hover:from-red-600 hover:to-pink-600 hover:scale-103 active:scale-97 text-white rounded text-[8px] font-mono font-black uppercase transition-all cursor-pointer"
                                >
                                  Erase
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingTicketId(null)}
                                  className="px-2 py-0.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:scale-103 active:scale-97 text-slate-300 rounded text-[8px] font-mono font-bold uppercase transition-all cursor-pointer"
                                >
                                  Abort
                                </button>
                              </div>
                            </motion.div>
                          ) : (
                            <motion.button
                              type="button"
                              key="delete-btn"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              onClick={() => setDeletingTicketId(ticket.id)}
                              className="p-1.5 px-2 bg-slate-950 text-rose-400 border border-rose-950 hover:bg-rose-950/30 hover:border-rose-900/50 transition-all rounded text-[9px] font-extrabold uppercase cursor-pointer flex items-center gap-1 leading-none"
                              title="Delete Support Ticket"
                            >
                              <Trash className="w-3 h-3 text-rose-500" />
                              <span>Delete</span>
                            </motion.button>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-950/40 p-4 rounded-xl border border-white/5 text-[11px] text-slate-400">
                    <div>
                      <span className="text-[8px] text-slate-600 block uppercase font-bold">Submitter Name:</span>
                      <strong className="text-white">{ticket.fullName}</strong>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-600 block uppercase font-bold">Email Address:</span>
                      <span className="text-slate-300">{ticket.email}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-600 block uppercase font-bold">Game System:</span>
                      <span className="text-white font-bold">{ticket.gameName}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-600 block uppercase font-bold">Player ID:</span>
                      <span className="text-white font-semibold">{ticket.playerId}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[8px] text-slate-600 uppercase font-bold block">Issue Description:</span>
                    <p className="text-[11px] text-slate-300 font-sans leading-relaxed p-3 bg-slate-950/20 rounded-xl border border-white/5">{ticket.message}</p>
                  </div>

                  {ticket.orderId && (
                    <div>
                      <span className="text-[8px] text-slate-600 uppercase font-bold block">Disputed Order Reference:</span>
                      <span className="text-pink-400 text-[10px] font-bold">#{ticket.orderId}</span>
                    </div>
                  )}

                  {ticket.attachmentUrl && (
                    <div className="space-y-1">
                      <span className="text-[8px] text-slate-600 uppercase font-bold block">screenshot attachment:</span>
                      <a href={ticket.attachmentUrl} target="_blank" rel="noreferrer" className="inline-block hover:opacity-90">
                        <img src={ticket.attachmentUrl} alt="Screenshot Dispute" className="w-48 h-28 object-cover rounded-xl border border-white/10 hover:border-cyan-400/30 transition-all shadow-md" />
                      </a>
                    </div>
                  )}

                  <div className="space-y-2 border-t border-white/5 pt-4">
                    <span className="text-[8px] text-slate-600 uppercase font-bold block">Submit Reply Coordinate:</span>
                    
                    {ticket.adminReply && (
                      <div className="p-3 bg-purple-950/20 border border-purple-500/20 rounded-xl space-y-1 mb-2">
                        <span className="text-[9px] text-purple-400 font-bold block">CURRENT ANSWER:</span>
                        <p className="text-[11px] text-purple-100 font-sans leading-relaxed">{ticket.adminReply}</p>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write professional response resolving this inquiry..."
                        value={adminRepliesState[ticket.id] || ''}
                        onChange={(e) => setAdminRepliesState(p => ({ ...p, [ticket.id]: e.target.value }))}
                        className="flex-1 p-2 bg-slate-950 border border-white/10 focus:border-cyan-400 rounded-xl text-white text-xs outline-none placeholder-slate-700"
                      />
                      <button
                        onClick={() => {
                          const replyText = adminRepliesState[ticket.id]?.trim();
                          if (!replyText) {
                            alert('Kindly key in some coordinates text to submit a reply.');
                            return;
                          }
                          store.updateTicketStatus(ticket.id, 'resolved', replyText);
                          alert(`Responded and resolved Ticket #${ticket.id.toUpperCase()} successfully!`);
                          setAdminRepliesState(p => ({ ...p, [ticket.id]: '' }));
                        }}
                        className="p-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors cursor-pointer shrink-0 uppercase tracking-wider text-[10px] flex items-center justify-center"
                      >
                        Submit Response
                      </button>
                    </div>
                  </div>

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </div>
      )}

      {/* FULL PAYMENT PROOF SCREENSHOT INSPECT MODAL */}
      <AnimatePresence>
        {selectedScreenshotOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-55 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 select-none animate-fade-in"
            onClick={() => setSelectedScreenshotOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-slate-900 border border-cyan-400/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative"
            >
              <div className="absolute top-4 right-4 z-10">
                <button
                  type="button"
                  onClick={() => setSelectedScreenshotOrder(null)}
                  className="p-1 px-3 bg-slate-950 hover:bg-slate-800 text-white rounded-full border border-slate-700 text-xs transition-colors cursor-pointer"
                >
                  Close ✕
                </button>
              </div>

              {/* Ambient Accent Line */}
              <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 to-indigo-600"></div>

              <div className="p-5 border-b border-indigo-950/60 flex flex-col gap-1">
                <span className="text-[9px] font-mono font-black text-cyan-400 uppercase tracking-widest">TRANSACTION VERIFICATION RADAR</span>
                <h3 className="text-sm font-black text-white uppercase font-sans">
                  PROVE RECEIPT #{selectedScreenshotOrder.id.slice(6, 16).toUpperCase()}
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[60vh] p-4 bg-slate-950 flex items-center justify-center border-b border-indigo-950/40">
                {selectedScreenshotOrder.paymentScreenshot ? (
                  <img
                    src={selectedScreenshotOrder.paymentScreenshot}
                    alt="Transaction verification receipt"
                    className="max-w-full max-h-[50vh] object-contain rounded-lg border border-slate-800"
                  />
                ) : (
                  <div className="text-center py-10 font-mono text-slate-500 text-xs">
                    No image screenshot attachment exists on this transaction.
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-900 grid grid-cols-2 gap-4 text-left font-mono text-[10px]">
                <div>
                  <span className="text-slate-500 uppercase font-black block">Fulfillment target:</span>
                  <span className="text-slate-300 font-bold block truncate">
                    {selectedScreenshotOrder.packageName || selectedScreenshotOrder.listingTitle}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase font-black block">Paid volume:</span>
                  <span className="text-cyan-400 font-bold block">₹{selectedScreenshotOrder.pricePaid.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase font-black block">Destination/Player ID:</span>
                  <span className="text-zinc-305 block truncate">{selectedScreenshotOrder.targetPlayerId || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase font-black block">Purchaser email:</span>
                  <span className="text-indigo-400 block truncate">{selectedScreenshotOrder.userEmail}</span>
                </div>
              </div>

              <div className="p-4 bg-slate-950/60 border-t border-indigo-950 flex gap-2">
                <button
                  onClick={() => setSelectedScreenshotOrder(null)}
                  className="flex-1 p-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold rounded-xl uppercase font-mono tracking-wider transition-all cursor-pointer"
                >
                  Done Inspecting
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
