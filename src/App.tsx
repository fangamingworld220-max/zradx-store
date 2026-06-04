/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gamepad2, ShieldCheck, ShoppingBag, Trophy, User, LogOut, Sparkles, MessageSquare, AlertCircle, TrendingUp, Cpu, Award, Eye, EyeOff, Lock, Mail, ArrowRight, ExternalLink } from 'lucide-react';
import { store } from './lib/firebase';
import { UserProfile, Game, TopUpPackage, AccountListing } from './types';
import Marketplace from './components/Marketplace';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';
import LiveChat from './components/LiveChat';
import { ZradxLogo } from './components/ZradxLogo';
import AboutUs from './components/AboutUs';
import SupportCenter from './components/SupportCenter';
import ContactUs from './components/ContactUs';
import TermsOfUse from './components/TermsOfUse';
import PrivacyPolicy from './components/PrivacyPolicy';
import { LoginInterface } from './components/LoginInterface';
import StorefrontLanding from './components/StorefrontLanding';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'marketplace' | 'dashboard' | 'admin' | 'about' | 'support' | 'contact' | 'terms' | 'privacy'>('home');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Auth Form Fields
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authOtpCode, setAuthOtpCode] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [isAdminPasswordScreen, setIsAdminPasswordScreen] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [shouldShake, setShouldShake] = useState(false);

  // New Password auth credentials variables
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('otp');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authRole, setAuthRole] = useState<'user' | 'admin' | ''>('');
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isForgotPasswordScreen, setIsForgotPasswordScreen] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordNewPass, setForgotPasswordNewPass] = useState('');
  const [forgotPasswordSuccessMsg, setForgotPasswordSuccessMsg] = useState('');

  // Home Page Assets state
  const [featuredGames, setFeaturedGames] = useState<Game[]>([]);
  const [trendingListings, setTrendingListings] = useState<AccountListing[]>([]);
  const [flashSalePackages, setFlashSalePackages] = useState<TopUpPackage[]>([]);
  const [selectedGameId, setSelectedGameId] = useState<string>('mlbb');
  const [activeSlide, setActiveSlide] = useState(0);

  // Dynamic Password & Registration Strength Calculations
  const isEmailValid = authEmail.trim().includes('@');
  const isUsernameValid = authUsername.trim().length > 0;
  const isPasswordMinLength = authPassword.length >= 8;
  const hasPasswordLetter = /[a-zA-Z]/.test(authPassword);
  const hasPasswordNumber = /[0-9]/.test(authPassword);
  const isPasswordComplex = hasPasswordLetter && hasPasswordNumber;
  const doPasswordsMatch = authPassword.length > 0 && authPassword === authConfirmPassword;

  let passwordStrengthText = '';
  let passwordStrengthColor = 'bg-slate-850';
  let passwordStrengthWidth = 'w-0';

  if (authPassword.length > 0) {
    if (authPassword.length < 6) {
      passwordStrengthText = 'Weak';
      passwordStrengthColor = 'bg-pink-500';
      passwordStrengthWidth = 'w-1/4';
    } else if (authPassword.length < 8 || !isPasswordComplex) {
      passwordStrengthText = 'Moderate';
      passwordStrengthColor = 'bg-amber-500';
      passwordStrengthWidth = 'w-2/4';
    } else if (authPassword.length >= 12 && isPasswordComplex) {
      passwordStrengthText = 'Excellent';
      passwordStrengthColor = 'bg-emerald-500';
      passwordStrengthWidth = 'w-full';
    } else {
      passwordStrengthText = 'Strong';
      passwordStrengthColor = 'bg-cyan-500';
      passwordStrengthWidth = 'w-3/4';
    }
  }

  const promoSlides = [
    {
      title: "ZRADX Esports Arena Portal",
      desc: "Buy and sell premium gaming accounts or get instant top-ups for BGMI, Clash of Clans, MLBB and Free Fire characters safely with 100% security.",
      tag: "NEW ESPORTS LAUNCH",
      bgUrl: "/src/assets/images/slide_one_1779867959252.png",
    },
    {
      title: "Secure Buyer escrow Protection",
      desc: "Every listed gaming account and coin pouch trade runs in our custom admin arbitration sandbox limit for full protection.",
      tag: "100% SAFE GUARANTEE",
      bgUrl: "/src/assets/images/slide_two_1779867977492.png",
    },
    {
      title: "Auto-ID Delivery Sandbox",
      desc: "Using advanced instant top-up API delivery. Key in player IDs inside the specialized Player ID module, and instantly receive points.",
      tag: "INSTANT IN-GAME DELIVERY",
      bgUrl: "/src/assets/images/slide_three_1779867996606.png",
    }
  ];

  useEffect(() => {
    // Autoplay slider
    const interval = setInterval(() => {
      setActiveSlide(p => (p + 1) % promoSlides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleStoreChange = () => {
      setCurrentUser(store.getCurrentUser());
      setFeaturedGames(store.getGames());
      setTrendingListings(store.getListings().filter(l => l.status === 'active').slice(0, 3));
      setFlashSalePackages(store.getPackages().filter(p => p.discountPrice && p.discountPrice < p.price).slice(0, 4));
    };

    handleStoreChange();
    const unsubscribe = store.subscribe(handleStoreChange);
    return () => unsubscribe();
  }, []);

  const handleDemoAuth = async (role: 'user' | 'admin') => {
    setAuthLoading(true);
    setAuthError('');
    try {
      if (role === 'admin') {
        setIsAdminPasswordScreen(true);
        setAuthLoading(false);
        return;
      } else {
        const u = await store.loginOrSignup('gamer_john_doe@gmail.com', 'JohnDoe');
        setCurrentUser(u);
      }
      setIsAuthModalOpen(false);
      setIsOtpSent(false);
      setAuthEmail('');
      setAuthName('');
      setAuthOtpCode('');
    } catch (err: any) {
      setAuthError('Authentication failed. Clear local cache and try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const u = await store.loginOrSignup('gamer.zradx@gmail.com', 'ZRADX Gamer');
      setCurrentUser(u);
      setIsAuthModalOpen(false);
      clearAuthStates();
    } catch (err: any) {
      setAuthError('Google Sign-In failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (adminPasswordInput !== 'zradx@1247') {
      setAuthError('Access Denied: Invalid Master Admin Password.');
      return;
    }
    setAuthLoading(true);
    try {
      const u = await store.loginOrSignup('shbubaneshori@gmail.com', 'ZRADX Owner');
      setCurrentUser(u);
      setIsAuthModalOpen(false);
      setIsAdminPasswordScreen(false);
      setAdminPasswordInput('');
      setIsOtpSent(false);
      setAuthEmail('');
      setAuthName('');
      setAuthOtpCode('');
    } catch {
      setAuthError('Failed to sign in. Try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authEmail.trim() || !authEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (authEmail.toLowerCase().trim() === 'shbubaneshori@gmail.com') {
      setIsAdminPasswordScreen(true);
      return;
    }
    setAuthLoading(true);

    // Generate secure random 4-digit code (from 1000 to 9999)
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);

    // Debug log code ONLY for security audit and developers behind the scenes
    console.log(`[Developer Debug] Generated Secure Verification OTP for ${authEmail}: ${code}`);

    setTimeout(() => {
      setIsOtpSent(true);
      setAuthLoading(false);
    }, 1200);
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authOtpCode.trim() || authOtpCode.length < 4) {
      setAuthError('Please enter the 4-digit code sent to your email.');
      return;
    }
    if (authEmail.toLowerCase().trim() === 'shbubaneshori@gmail.com') {
      setIsAdminPasswordScreen(true);
      return;
    }

    // STRICT COMPARISON with hidden generated code
    if (authOtpCode.trim() !== generatedOtp) {
      setAuthError('Incorrect security code. Please try again.');
      setShouldShake(true);
      setTimeout(() => setShouldShake(false), 500);
      return;
    }

    setAuthLoading(true);
    try {
      // Login or register user in store
      const u = await store.loginOrSignup(authEmail, authName || authEmail.split('@')[0]);
      
      // Save their email to localStorage as "loggedInUser" explicitly
      localStorage.setItem('loggedInUser', authEmail);

      setCurrentUser(u);
      setIsAuthModalOpen(false);
      clearAuthStates();
    } catch {
      setAuthError('OTP Verification mismatch. Try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authEmail.trim()) {
      setAuthError('Please enter your email or username.');
      return;
    }
    if (!authPassword.trim()) {
      setAuthError('Please enter your password.');
      return;
    }
    setAuthLoading(true);
    try {
      const u = await store.loginWithPassword(authEmail, authPassword);
      setCurrentUser(u);
      setIsAuthModalOpen(false);
      clearAuthStates();
    } catch (err: any) {
      setAuthError(err.message || 'Incorrect credentials. Please verify your details.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePasswordSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authName.trim()) {
      setAuthError('Please enter your Name.');
      return;
    }
    if (!authEmail.trim() || !authEmail.includes('@')) {
      setAuthError('Please enter a valid Email address.');
      return;
    }
    if (authPassword.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    const hasLetter = /[a-zA-Z]/.test(authPassword);
    const hasNumber = /[0-9]/.test(authPassword);
    if (!hasLetter || !hasNumber) {
      setAuthError('Password must contain a mix of letters and numbers.');
      return;
    }
    if (!authRole) {
      setAuthError('Please select a Role to register.');
      return;
    }
    if (!termsAccepted) {
      setAuthError('Please agree to our Privacy Policy and Terms of Service to sign up.');
      return;
    }
    setAuthLoading(true);
    try {
      const username = authEmail.split('@')[0] + Math.floor(100 + Math.random() * 900).toString();
      const u = await store.registerWithPassword(authEmail, username, authPassword, authName, authRole);
      setCurrentUser(u);
      setIsAuthModalOpen(false);
      clearAuthStates();
    } catch (err: any) {
      setAuthError(err.message || 'Failed to complete registration. Try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setForgotPasswordSuccessMsg('');
    if (!forgotPasswordEmail.trim() || !forgotPasswordEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (forgotPasswordNewPass.length < 8) {
      setAuthError('New password must be at least 8 characters long.');
      return;
    }
    const hasLetter = /[a-zA-Z]/.test(forgotPasswordNewPass);
    const hasNumber = /[0-9]/.test(forgotPasswordNewPass);
    if (!hasLetter || !hasNumber) {
      setAuthError('New password must contain a mix of letters and numbers.');
      return;
    }
    setAuthLoading(true);
    try {
      await store.resetUserPassword(forgotPasswordEmail, forgotPasswordNewPass);
      setForgotPasswordSuccessMsg('Password updated successfully! You can now log in.');
      setTimeout(() => {
        setIsForgotPasswordScreen(false);
        setForgotPasswordSuccessMsg('');
        setForgotPasswordEmail('');
        setForgotPasswordNewPass('');
      }, 3000);
    } catch (err: any) {
      setAuthError(err.message || 'Underlying reset error.');
    } finally {
      setAuthLoading(false);
    }
  };

  const clearAuthStates = () => {
    setAuthEmail('');
    setAuthName('');
    setAuthOtpCode('');
    setIsOtpSent(false);
    setAuthUsername('');
    setAuthPassword('');
    setAuthConfirmPassword('');
    setAuthRole('');
    setTermsAccepted(false);
    setRememberMe(false);
    setShowPassword(false);
    setAuthError('');
  };

  const logoutUser = () => {
    store.signOut();
    setCurrentUser(null);
    setActiveTab('home');
  };

  const pageTransition = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -15 },
    transition: { duration: 0.3, ease: "easeOut" }
  };

  if (!currentUser) {
    return (
      <div id="zradx-viewport-container" className="min-h-screen bg-[#030508] text-slate-100 flex flex-col antialiased relative overflow-x-hidden justify-between">
        {/* Immersive Floating Ambient Glow Elements */}
        <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] bg-purple-600/5 blur-[150px] rounded-full pointer-events-none select-none z-0"></div>
        <div className="absolute top-[30vh] right-[10%] w-[500px] h-[500px] bg-cyan-500/5 blur-[150px] rounded-full pointer-events-none select-none z-0"></div>
        <div className="absolute bottom-[-100px] left-[15%] w-[600px] h-[600px] bg-indigo-600/5 blur-[160px] rounded-full pointer-events-none select-none z-0"></div>
        
        {/* Simple minimalist visitor header with only store branding & logo */}
        <header className="sticky top-0 z-40 bg-black/40 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.4)] p-2">
          <div
            className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between rounded-2xl border border-white/10 shadow-[inner_0_1px_2px_rgba(255,255,255,0.1)]"
            style={{
              backgroundImage: "linear-gradient(to right, rgba(3, 5, 8, 0.75) 0%, rgba(3, 5, 8, 0.2) 50%, rgba(3, 5, 8, 0.75) 100%), url('/src/assets/images/header_archer_banner_new_1780125182513.png')",
              backgroundSize: 'cover',
              backgroundPosition: 'center 40%',
              backgroundRepeat: 'no-repeat',
            }}
          >
            {/* Logo Brand */}
            <div className="flex items-center gap-3 select-none">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-purple-500/30 overflow-hidden shadow-lg shadow-indigo-500/5 bg-black/40 p-1">
                <ZradxLogo className="w-full h-full" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-350 to-purple-400 uppercase">
                  ZRADX STORE
                </h1>
                <p className="text-[8px] font-mono text-cyan-400 uppercase font-bold tracking-widest leading-none">GAMING MARKETPLACE</p>
              </div>
            </div>

            {/* Standard Login trigger top-right */}
            <button
              onClick={() => {
                setAuthMode('login');
                setIsAuthModalOpen(true);
              }}
              className="group flex items-center gap-2 p-2 px-4 bg-slate-900 hover:bg-slate-800 hover:border-cyan-400/45 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer border border-white/5 uppercase tracking-wider"
            >
              <span>Sign In</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>
        </header>

        {/* Landing body */}
        <main className="flex-1 flex flex-col justify-center">
          <StorefrontLanding 
            onSuccess={(user) => {
              setCurrentUser(user);
            }}
            onOpenStandardAuth={() => {
              setAuthMode('login');
              setIsAuthModalOpen(true);
            }}
          />
        </main>

        {/* Minimal clean copyright footer */}
        <footer className="bg-slate-950/65 border-t border-indigo-950/40 text-center font-sans text-[10px] text-slate-600 py-6">
          <div className="max-w-7xl mx-auto px-6">
            <p className="font-mono uppercase tracking-widest">© {new Date().getFullYear()} ZRADX STORE. ALL RIGHTS RESERVED. SANCTIONED SECURE PORTAL.</p>
          </div>
        </footer>

        {/* Auth modal so user can do standard login/otp/admin access if requested */}
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4" id="auth-modal-screen">
            <div className="w-full max-w-md border border-slate-800 bg-slate-950 text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => {
                  setIsAuthModalOpen(false);
                }}
                className="absolute top-4 right-4 p-1 px-2.5 rounded-full text-xs z-10 cursor-pointer bg-slate-900 border border-slate-800 text-slate-500 hover:text-white transition-colors"
                id="btn-close-auth"
              >
                ✕
              </button>
              <LoginInterface 
                onSuccess={(user) => {
                  setCurrentUser(user);
                  setIsAuthModalOpen(false);
                }}
                onClose={() => setIsAuthModalOpen(false)}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div id="zradx-viewport-container" className="min-h-screen bg-[#030508] text-slate-100 flex flex-col antialiased relative overflow-x-hidden">
      {/* Immersive Floating Ambient Glow Elements */}
      <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] bg-purple-600/5 blur-[150px] rounded-full pointer-events-none select-none z-0"></div>
      <div className="absolute top-[30vh] right-[10%] w-[500px] h-[500px] bg-cyan-500/5 blur-[150px] rounded-full pointer-events-none select-none z-0"></div>
      <div className="absolute bottom-[-100px] left-[15%] w-[600px] h-[600px] bg-indigo-600/5 blur-[160px] rounded-full pointer-events-none select-none z-0"></div>
      
      {/* ESPORTS NEON HEADER */}
      <header className="sticky top-0 z-40 bg-black/40 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.4)] p-2">
        <div
          className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between rounded-2xl border border-white/10 shadow-[inner_0_1px_2px_rgba(255,255,255,0.1)]"
          style={{
            backgroundImage: "linear-gradient(to right, rgba(3, 5, 8, 0.75) 0%, rgba(3, 5, 8, 0.2) 50%, rgba(3, 5, 8, 0.75) 100%), url('/src/assets/images/header_archer_banner_new_1780125182513.png')",
            backgroundSize: 'cover',
            backgroundPosition: 'center 40%',
            backgroundRepeat: 'no-repeat',
          }}
        >
          
          {/* Logo Brand */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-purple-500/30 overflow-hidden shadow-lg shadow-indigo-500/5 group-hover:scale-105 transition-all bg-black/40 p-1">
              <ZradxLogo className="w-full h-full" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-350 to-purple-400 uppercase">
                ZRADX STORE
              </h1>
              <p className="text-[8px] font-mono text-cyan-400 group-hover:text-purple-400 transition-colors uppercase font-bold tracking-widest leading-none">GAMING MARKETPLACE</p>
            </div>
          </div>

          {/* Navigation links */}
          <nav className="hidden md:flex items-center gap-1 text-xs uppercase font-extrabold tracking-wider">
            <button
              onClick={() => setActiveTab('home')}
              className={`p-2.5 px-5 rounded-lg transition-all cursor-pointer duration-250 ${
                activeTab === 'home'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Home Arena
            </button>
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`p-2.5 px-5 rounded-lg transition-all cursor-pointer duration-250 ${
                activeTab === 'marketplace'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Buy Topup & Accounts
            </button>
            <button
              onClick={() => {
                if (currentUser) {
                  setActiveTab('dashboard');
                } else {
                  setAuthMode('login');
                  setIsAuthModalOpen(true);
                }
              }}
              className={`p-2.5 px-5 rounded-lg transition-all cursor-pointer duration-250 ${
                activeTab === 'dashboard'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              User Portal
            </button>
            <button
              onClick={() => setActiveTab('support')}
              className={`p-2.5 px-5 rounded-lg transition-all cursor-pointer duration-250 ${
                activeTab === 'support'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Support Center
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className={`p-2.5 px-5 rounded-lg transition-all cursor-pointer duration-250 ${
                activeTab === 'contact'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Contact Us
            </button>
            
            {/* Super Admin Shield lock icon tab */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`p-2.5 px-5 rounded-lg transition-all cursor-pointer border-dashed border border-pink-500/40 flex items-center gap-2 ${
                  activeTab === 'admin'
                    ? 'text-pink-400 bg-pink-950/20 border-pink-400'
                    : 'text-pink-500/80 hover:text-white hover:bg-pink-950/20 shadow-md shadow-pink-500/10'
                }`}
              >
                <Cpu className="w-4 h-4 text-pink-500 animate-spin" /> Control Deck
              </button>
            )}
          </nav>

          {/* User Widget controls */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-3 bg-slate-900/60 p-1.5 pl-3.5 pr-1.5 rounded-full border border-indigo-950">
                <div className="hidden sm:block text-right select-none font-mono">
                  <p className="text-[9px] font-bold text-slate-500 leading-none">@{currentUser.displayName}</p>
                  <p className="text-xs font-black text-cyan-400 leading-tight mt-0.5">₹{currentUser.walletBalance.toFixed(2)}</p>
                </div>
                
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="w-8 h-8 rounded-full bg-indigo-900/40 border border-[#1bf] flex items-center justify-center hover:scale-115 transition-all cursor-pointer"
                >
                  <User className="w-4 h-4 text-cyan-400" />
                </button>

                <button
                  onClick={logoutUser}
                  title="Logout Session"
                  className="p-1.5 text-slate-500 hover:text-pink-500 rounded-full transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="group flex items-center gap-2 p-2 px-4.5 bg-gradient-to-r from-cyan-550 via-indigo-600 to-indigo-700 hover:scale-[1.03] active:scale-[0.97] hover:border-cyan-400 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-505/20 border border-cyan-400/30 uppercase tracking-wider"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-300 group-hover:translate-x-1.5 transition-transform duration-250 ease-out" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* VIEW TABS SWAPPER MODULE */}
      <main className="flex-1 pb-16">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: HOME LANDING PAGE */}
          {activeTab === 'home' && (
            <motion.div
              key="home-page"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-16"
            >
              
              {/* Promo billboard slideshow */}
              <div className="max-w-7xl mx-auto px-4 mt-8">
                <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden border border-white/10 shadow-2xl glass-panel">
                  {promoSlides.map((slide, idx) => (
                    <div
                      key={idx}
                      className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                        activeSlide === idx ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <img
                        src={slide.bgUrl}
                        alt={slide.title}
                        className="w-full h-full object-cover opacity-20"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent"></div>
                      
                      <div className="absolute inset-y-0 left-6 sm:left-14 flex flex-col justify-center text-left max-w-xl space-y-4">
                        <span className="p-1 px-3 bg-cyan-500/10 border border-cyan-500/40 text-cyan-300 rounded-full text-[8px] font-mono tracking-widest font-black uppercase w-max">
                          {slide.tag}
                        </span>
                        <h2 className="text-2xl sm:text-3.5xl font-black text-white uppercase tracking-tight antialiased leading-none">
                          {slide.title}
                        </h2>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {slide.desc}
                        </p>
                        <button
                          onClick={() => setActiveTab('marketplace')}
                          className="p-3 px-8 bg-gradient-to-r from-cyan-500 to-indigo-650 hover:scale-105 transition-all text-white text-xs font-bold rounded-xl w-max uppercase tracking-wider cursor-pointer shadow-md shadow-indigo-500/10"
                        >
                          Explore Market Arena
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Indicator dots */}
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                    {promoSlides.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveSlide(idx)}
                        className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                          activeSlide === idx ? 'bg-cyan-400 w-6' : 'bg-slate-700 hover:bg-slate-600'
                        }`}
                      ></button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Browse Categories (Games Grid) */}
              <div className="max-w-7xl mx-auto px-4 text-center">
                <div className="mb-8">
                  <span className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase block mb-1">SECTION #01</span>
                  <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wide">Supported Gaming Arenas</h3>
                  <p className="text-xs text-slate-500">Fast direct top-ups for global Esports leagues.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {featuredGames.map(game => (
                    <div
                      key={game.id}
                      onClick={() => {
                        setSelectedGameId(game.id);
                        setActiveTab('marketplace');
                      }}
                      className="group relative h-40 rounded-3xl overflow-hidden border border-white/5 hover:border-cyan-500/30 transition-all duration-300 cursor-pointer flex flex-col justify-end p-4 bg-slate-950/40 glass-panel"
                    >
                      <img src={game.categoryPhotoUrl} alt={game.name} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent"></div>
                      
                      <div className="relative text-left z-10">
                        <h4 className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors uppercase">{game.name}</h4>
                        <p className="text-[9px] font-mono text-slate-500 uppercase flex items-center gap-1 mt-0.5">
                          Topups & listings <ChevronRightSmall />
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flash Sales & Coupons Box */}
              <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left side: Flash Packages Topups (7 columns) */}
                <div className="lg:col-span-8 space-y-6 text-left">
                  <div>
                    <span className="text-[10px] font-mono text-purple-400 tracking-widest uppercase block mb-1">SECTION #02</span>
                    <h3 className="text-xl font-bold text-white uppercase tracking-wide flex items-center gap-2">
                      <Sparkles className="text-cyan-400 animate-pulse w-5 h-5" /> Active Top-Up Promo Bundles
                    </h3>
                    <p className="text-xs text-slate-500">Procure immediate game pouches with massive margins saved.</p>
                  </div>

                  {flashSalePackages.length === 0 ? (
                    <p className="text-xs text-slate-600 py-6 border border-dashed border-slate-900 rounded-xl text-center font-mono">No discounted packages online at this moment.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {flashSalePackages.map(p => (
                        <div
                          key={p.id}
                          onClick={() => {
                            setSelectedGameId(p.gameId);
                            setActiveTab('marketplace');
                          }}
                          className="p-4 rounded-2xl border border-white/10 hover:border-cyan-500/30 hover:scale-[1.01] transition-all flex justify-between items-center cursor-pointer glass-panel"
                        >
                          <div>
                            <span className="p-0.5 px-2 bg-pink-600 rounded text-[7px] font-mono font-black text-white uppercase mb-1.5 inline-block">Flash Pouch</span>
                            <h4 className="text-xs font-bold text-white leading-tight">{p.name}</h4>
                            <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wide mt-1 block">Game ID: {p.gameId.toUpperCase()}</span>
                          </div>

                          <div className="text-right font-mono select-none">
                            <p className="text-xs text-slate-500 line-through">₹{p.price.toFixed(2)}</p>
                            <p className="text-md font-black text-cyan-400">₹{p.discountPrice?.toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right side: Coupons details slide cards (4 columns) */}
                <div className="lg:col-span-4 bg-gradient-to-br from-indigo-950/20 via-slate-950/20 to-slate-950/20 border border-white/10 p-6 rounded-3xl text-left space-y-6 glass-panel">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
                      <TrendingUp className="text-cyan-400 w-4 h-4" /> Active Promotion Ledger
                    </h4>
                    <p className="text-[10px] text-indigo-300 font-mono mt-0.5">APPLY DURING PURCHASE CHECKOUT</p>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5 font-mono text-center space-y-1">
                      <p className="text-[9px] text-slate-500 uppercase">NEW MEMBERS CREDIT</p>
                      <h3 className="text-lg font-black text-cyan-400 tracking-wider">NEONPLAY</h3>
                      <p className="text-[10px] text-slate-400">Instantly save 15% on custom listed game accounts.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trending Collectible listed accounts */}
              <div className="max-w-7xl mx-auto px-4 text-center">
                <div className="mb-8">
                  <span className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase block mb-1">SECTION #03</span>
                  <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wide">Featured Esports Listings</h3>
                  <p className="text-xs text-slate-500">Acquire top-tier ranks, hero inventories, and verified credentials instantly.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {trendingListings.map(listing => (
                    <div
                      key={listing.id}
                      onClick={() => {
                        setSelectedGameId(listing.gameId);
                        setActiveTab('marketplace');
                      }}
                      className="border border-white/5 rounded-3xl overflow-hidden hover:border-purple-500/30 transition-all duration-300 flex flex-col justify-between text-left cursor-pointer group glass-panel"
                    >
                      <div className="relative h-44 bg-slate-950 overflow-hidden">
                        <img src={listing.screenshots[0]} alt={listing.title} className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform" />
                        <span className="absolute top-3 left-3 p-1 px-3 bg-slate-950/80 backdrop-blur-md rounded-full text-[9px] font-mono text-cyan-400 font-bold border border-cyan-455/15">
                          {listing.rank}
                        </span>
                      </div>

                      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors line-clamp-1 uppercase">{listing.title}</h4>
                          <p className="text-[10px] text-slate-500 font-mono mt-1">Gamer Level: {listing.level} • Skin Unlock count: {listing.skinsCount}</p>
                        </div>

                        <div className="flex justify-between items-center pt-4 border-t border-slate-950">
                          <span className="text-md font-black text-purple-400 font-mono">₹{listing.price.toFixed(2)}</span>
                          <span className="text-[10px] text-cyan-400 font-bold flex items-center gap-1">
                            Inspect Trade <ChevronRightSmall />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security escrow banner footer */}
              <div className="max-w-7xl mx-auto px-4 pb-12 animate-fade-in">
                <div className="p-6 bg-gradient-to-r from-cyan-950/20 via-indigo-950/20 to-purple-950/20 backdrop-blur-xl rounded-3xl border border-white/10 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4 shadow-xl shadow-cyan-500/5">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wide flex items-center justify-center sm:justify-start gap-1">
                      <ShieldCheck className="w-5 h-5 text-cyan-400" /> ZRADX STORE Protection Escrow
                    </h4>
                    <p className="text-xs text-slate-400">
                      We strictly hold funds during seller credential transit. Sellers require verified identification, ensuring zero scammers.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('marketplace')}
                    className="p-3.5 px-8 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:scale-105 transition-all text-slate-950 font-black rounded-full text-xs uppercase tracking-wider cursor-pointer glowing-shadow-cyan"
                  >
                    Trade Safely Now
                  </button>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 2: CENTRAL MARKETPLACE */}
          {activeTab === 'marketplace' && (
            <motion.div
              key="marketplace-tab"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <Marketplace 
                currentUser={currentUser} 
                selectedGameId={selectedGameId}
                onSelectGameId={setSelectedGameId}
                onNavigateToTab={(tab: string) => {
                  if (tab === 'profile') {
                    setAuthMode('login');
                    setIsAuthModalOpen(true);
                  }
                }} 
              />
            </motion.div>
          )}

          {/* TAB 3: USER DASHBOARD PORTAL */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard-tab"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <UserDashboard 
                currentUser={currentUser} 
                onNavigateToTab={(tab: string) => {
                  if (tab === 'profile') {
                    setAuthMode('login');
                    setIsAuthModalOpen(true);
                  }
                }} 
              />
            </motion.div>
          )}

          {/* TAB 4: MASTER CONTROL ADMINISTRATION HUB */}
          {activeTab === 'admin' && (
            <motion.div
              key="admin-tab"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <AdminPanel 
                currentUser={currentUser} 
                onNavigateToTab={(tab: string) => {
                  if (tab === 'profile') {
                    setAuthMode('login');
                    setIsAuthModalOpen(true);
                  }
                }} 
              />
            </motion.div>
          )}

          {/* TAB 5: ABOUT US */}
          {activeTab === 'about' && (
            <motion.div
              key="about-tab"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <AboutUs />
            </motion.div>
          )}

          {/* TAB 6: SUPPORT SUPPORT */}
          {activeTab === 'support' && (
            <motion.div
              key="support-tab"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <SupportCenter onGoToContact={() => setActiveTab('contact')} />
            </motion.div>
          )}

          {/* TAB 7: CONTACT CONTACT */}
          {activeTab === 'contact' && (
            <motion.div
              key="contact-tab"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <ContactUs currentUser={currentUser} />
            </motion.div>
          )}

          {/* TAB 8: TERMS OF USE AND SALE */}
          {activeTab === 'terms' && (
            <motion.div
              key="terms-tab"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <TermsOfUse />
            </motion.div>
          )}

          {/* TAB 9: PRIVACY POLICY */}
          {activeTab === 'privacy' && (
            <motion.div
              key="privacy-tab"
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <PrivacyPolicy />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER METADATA */}
      <footer className="bg-slate-950 border-t border-indigo-950/40 text-left font-sans text-xs text-slate-400 py-12 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg border border-purple-500/20 overflow-hidden flex items-center justify-center p-0.5 bg-black">
                <ZradxLogo className="w-full h-full" />
              </div>
              <span className="font-mono text-xs font-black text-white uppercase tracking-wider">ZRADX STORE</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-mono">
              The premium, automated, authorized esports voucher and virtual currency pipeline platform. Complete settlements in seconds.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-white uppercase tracking-widest font-mono">Navigation</h4>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li>
                <button onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-cyan-400 transition-colors cursor-pointer block text-left uppercase text-[9px] font-mono tracking-wider">
                  Arena Home
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('marketplace'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-cyan-400 transition-colors cursor-pointer block text-left uppercase text-[9px] font-mono tracking-wider">
                  Vouchers Market
                </button>
              </li>
              <li>
                <button onClick={() => { if (currentUser) { setActiveTab('dashboard'); } else { setAuthMode('login'); setIsAuthModalOpen(true); } window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-cyan-400 transition-colors cursor-pointer block text-left uppercase text-[9px] font-mono tracking-wider">
                  User Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-white uppercase tracking-widest font-mono">Support & Help</h4>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li>
                <button onClick={() => { setActiveTab('support'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-cyan-400 transition-colors cursor-pointer block text-left uppercase text-[9px] font-mono tracking-wider">
                  Help Center (FAQ)
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-cyan-400 transition-colors cursor-pointer block text-left uppercase text-[9px] font-mono tracking-wider">
                  Contact Us / Submit Ticket
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('about'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-cyan-400 transition-colors cursor-pointer block text-left uppercase text-[9px] font-mono tracking-wider">
                  About the Team
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-white uppercase tracking-widest font-mono">Legal Care</h4>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li>
                <button onClick={() => { setActiveTab('terms'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-cyan-400 transition-colors cursor-pointer block text-left uppercase text-[9px] font-mono tracking-wider">
                  Terms of Use and Sale
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveTab('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-cyan-400 transition-colors cursor-pointer block text-left uppercase text-[9px] font-mono tracking-wider">
                  Privacy Policy Charter
                </button>
              </li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-6 pt-6 border-t border-white/5 text-center font-mono text-[9px] text-slate-500 space-y-1">
          <p className="uppercase tracking-wider">ZRADX STORE COVENANT • ALL RIGHTS RESERVED © 2026</p>
          <p className="text-slate-600 uppercase">SECURE PAYMENT SANDBOX API ACTIVE • SECURED AGAINST TYPOS & SCAMS</p>
        </div>
      </footer>

      {/* AUTHENTICATION LOGIN / SIGN-UP OTP MODAL OVERLAY */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4" id="auth-modal-screen">
          <div className="w-full max-w-md border border-slate-800 bg-slate-950 text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setIsAuthModalOpen(false);
              }}
              className="absolute top-4 right-4 p-1 px-2.5 rounded-full text-xs z-10 cursor-pointer bg-slate-900 border border-slate-800 text-slate-500 hover:text-white transition-colors"
              id="btn-close-auth"
            >
              ✕
            </button>
            <LoginInterface 
              onSuccess={(user) => {
                setCurrentUser(user);
                setIsAuthModalOpen(false);
              }}
              onClose={() => setIsAuthModalOpen(false)}
            />
          </div>
        </div>
      )}
      {false && isAuthModalOpen && (
        <div className="hidden">
          <div>
            {/* If Forgot Password panel is active */}
          {isForgotPasswordScreen ? (
              <form onSubmit={handleForgotPassword} className="space-y-4 text-left font-mono">
                <div className="text-center space-y-1 select-none flex flex-col items-center">
                  <div className="w-12 h-12 rounded-2xl border border-cyan-500/20 overflow-hidden shadow-xl mb-1 bg-black/40 p-1">
                    <ZradxLogo className="w-full h-full" />
                  </div>
                  <h3 className="text-md font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-400 to-purple-400 uppercase tracking-wider">
                    Recover Credentials
                  </h3>
                  <p className="text-[9px] text-slate-400 uppercase">Input registered email to update your secure password</p>
                </div>

                <div className="p-3 bg-cyan-950/20 border border-cyan-500/15 text-cyan-400 rounded-xl text-[9px] uppercase font-black leading-relaxed">
                  🔄 Sandbox Password Recovery Mode: Your password will be updated instantly in local persistence. No email verification required.
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="text-[9px] text-slate-500 uppercase font-black">Registered Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <input
                      type="email"
                      required
                      placeholder="e.g. gamer@gmail.com"
                      value={forgotPasswordEmail}
                      onChange={(e) => setForgotPasswordEmail(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-xl outline-none text-xs text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="text-[9px] text-slate-500 uppercase font-black">New Strong Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <input
                      type="password"
                      required
                      placeholder="Min 8 characters (letters & numbers)"
                      value={forgotPasswordNewPass}
                      onChange={(e) => setForgotPasswordNewPass(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-xl outline-none text-xs text-white"
                    />
                  </div>
                </div>

                {authError && <p className="text-[10px] text-pink-500 uppercase font-mono tracking-wide font-black">✕ {authError}</p>}
                {forgotPasswordSuccessMsg && <p className="text-[10px] text-emerald-400 uppercase font-mono tracking-wide font-black">✓ {forgotPasswordSuccessMsg}</p>}

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPasswordScreen(false);
                      setAuthError('');
                    }}
                    className="p-2 bg-slate-900 hover:bg-slate-850 text-slate-400 text-xs rounded-xl transition-colors cursor-pointer border border-white/5 font-bold uppercase text-[9px]"
                  >
                    Back to Login
                  </button>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="flex-1 p-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-black rounded-xl uppercase tracking-wider cursor-pointer"
                  >
                    {authLoading ? 'Updating...' : 'Reset Password'}
                  </button>
                </div>
              </form>
            ) : isAdminPasswordScreen ? (
              <form onSubmit={handleAdminVerifyPassword} className="space-y-4 text-left font-mono">
                <div className="p-3 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-2xl text-[10px] uppercase font-black tracking-wider leading-relaxed bg-[#1b0811]">
                  🛡️ Masters Level Core Authentication Deck detected. Master administrative passkey verification required.
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="text-[9px] text-slate-500 uppercase font-black">SECURE MASTER PASSKEY</label>
                  <input
                    type="password"
                    required
                    placeholder="Enter Admin Password (e.g. zradx@1247)"
                    value={adminPasswordInput}
                    onChange={(e) => setAdminPasswordInput(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-pink-900/60 focus:border-pink-500 focus:ring-1 focus:ring-pink-500/20 rounded-xl outline-none text-xs text-white placeholder-slate-705 tracking-wide"
                  />
                </div>

                {authError && <p className="text-[10px] text-pink-500 uppercase tracking-widest font-black leading-snug">✕ {authError}</p>}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdminPasswordScreen(false);
                      setAdminPasswordInput('');
                      setAuthError('');
                    }}
                    className="p-2.5 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-950 text-xs rounded-xl text-slate-500 transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="flex-1 p-2.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-black rounded-xl uppercase tracking-wider cursor-pointer"
                  >
                    {authLoading ? 'Verifying...' : 'Unlock Control Deck'}
                  </button>
                </div>
              </form>
            ) : authMode === 'register' ? (
              /* REVISED CUSTOM REGISTRATION SYSTEM DECK COMPLEMENTING IMAGE (LIGHT PRESTIGE THEME) */
              <div className="space-y-4 font-sans select-none animate-fadeIn text-slate-850">
                <div className="text-center space-y-1 select-none pt-2 flex flex-col items-center">
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight font-sans text-center uppercase">Register</h2>
                  <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest font-mono">Create your gaming profile</p>
                </div>

                <form onSubmit={handlePasswordSignup} className="space-y-4 text-left font-sans">
                  {/* Name Input field */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Name"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full pb-1.5 px-0.5 border-b border-slate-200 focus:border-b-[#00A896] text-slate-800 text-xs outline-none bg-transparent transition-all placeholder-slate-350 font-medium"
                    />
                  </div>

                  {/* Email Input field */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Email</label>
                    <input
                      type="email"
                      required
                      placeholder="Email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full pb-1.5 px-0.5 border-b border-slate-200 focus:border-b-[#00A896] text-slate-800 text-xs outline-none bg-transparent transition-all placeholder-slate-350 font-medium"
                    />
                  </div>

                  {/* Password Input field */}
                  <div className="space-y-1 font-sans">
                    <label className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full pb-1.5 pr-6 px-0.5 border-b border-slate-200 focus:border-b-[#00A896] text-slate-800 text-xs outline-none bg-transparent transition-all placeholder-slate-350 font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-0.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Custom Role Dropdown field */}
                  <div className="space-y-1 text-left relative font-sans">
                    <label className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">Role</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsRoleDropdownOpen(prev => !prev)}
                        className="w-full text-left pb-1.5 px-0.5 border-b border-slate-200 focus:border-b-[#00A896] text-slate-800 text-xs outline-none bg-transparent flex justify-between items-center cursor-pointer transition-colors font-semibold"
                      >
                        <span className={authRole ? "text-slate-800 font-bold" : "text-slate-400"}>
                          {authRole ? (authRole === 'admin' ? 'Admin' : 'User') : '--Select Role--'}
                        </span>
                        <span className="text-slate-400 text-[10px] scale-y-75">▼</span>
                      </button>

                      {isRoleDropdownOpen && (
                        <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-xl z-20 overflow-hidden text-xs py-1 animate-fadeIn">
                          <div
                            onClick={() => {
                              setAuthRole('user');
                              setIsRoleDropdownOpen(false);
                              setAuthError('');
                            }}
                            className={`p-2.5 px-3 transition-colors cursor-pointer flex justify-between items-center text-slate-705 hover:bg-[#00A896] hover:text-white ${
                              authRole === 'user' ? 'bg-[#00A896]/10 text-[#00A896] font-bold' : ''
                            }`}
                          >
                            <span>User</span>
                            {authRole === 'user' && <span className="text-[10px] font-bold">✓</span>}
                          </div>
                          <div
                            onClick={() => {
                              setAuthRole('admin');
                              setIsRoleDropdownOpen(false);
                              setAuthError('');
                            }}
                            className={`p-2.5 px-3 transition-colors cursor-pointer flex justify-between items-center text-slate-705 hover:bg-[#00A896] hover:text-white ${
                              authRole === 'admin' ? 'bg-[#00A896]/10 text-[#00A896] font-bold' : ''
                            }`}
                          >
                            <span>Admin</span>
                            {authRole === 'admin' && <span className="text-[10px] font-bold">✓</span>}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Terms Checkbox validation */}
                  <div className="flex items-start gap-2 select-none pt-1">
                    <input
                      type="checkbox"
                      required
                      id="terms-accepted-register"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="w-3.5 h-3.5 bg-transparent border-slate-200 text-[#00A896] focus:ring-0 cursor-pointer mt-0.5 rounded"
                    />
                    <label htmlFor="terms-accepted-register" className="text-[10px] text-slate-400 leading-normal font-sans cursor-pointer text-left font-medium">
                      I accept the{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setIsAuthModalOpen(false);
                          setActiveTab('terms');
                        }}
                        className="text-[#00A896] hover:text-[#009483] hover:underline font-bold cursor-pointer bg-transparent border-none p-0 inline align-baseline"
                      >
                        Terms of Use and Sale
                      </button>{' '}
                      and{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setIsAuthModalOpen(false);
                          setActiveTab('privacy');
                        }}
                        className="text-[#00A896] hover:text-[#009483] hover:underline font-bold cursor-pointer bg-transparent border-none p-0 inline align-baseline"
                      >
                        Privacy Policy Charter
                      </button>.
                    </label>
                  </div>

                  {authError && (
                    <p className="text-[10px] text-pink-600 font-bold uppercase tracking-wide text-center animate-shake">
                      ✕ {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 bg-[#00A896] hover:bg-[#009483] text-white text-xs font-bold rounded-xl uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer font-sans"
                  >
                    {authLoading ? 'Registering...' : 'Register'}
                  </button>

                  {/* Google sign option with simple divider */}
                  <div className="flex items-center gap-2 select-none py-1">
                    <div className="h-[1px] flex-1 bg-slate-200"></div>
                    <span className="text-[9px] font-sans uppercase tracking-wider font-bold text-slate-400">or</span>
                    <div className="h-[1px] flex-1 bg-slate-200"></div>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={authLoading}
                    className="w-full flex items-center justify-center gap-2.5 py-2 px-4 bg-white hover:bg-slate-50 text-slate-705 font-sans text-xs font-bold rounded-xl border border-slate-205 active:scale-98 transition-all cursor-pointer shadow-sm relative overflow-hidden"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                    </svg>
                    <span>Sign up with Google</span>
                  </button>

                  {/* Footer link back to login page */}
                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError('');
                        setIsRoleDropdownOpen(false);
                      }}
                      className="text-[11px] text-slate-400 hover:text-slate-700 font-semibold cursor-pointer transition-colors"
                    >
                      Already have an account?
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                {/* Toggle tabs for Login / Register */}
                <div className="flex bg-slate-900 border border-indigo-950/80 p-0.5 rounded-2xl select-none shrink-0 mb-1 animate-fadeIn">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                      setIsOtpSent(false);
                    }}
                    className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded-xl transition-all cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/10'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError('');
                      setIsOtpSent(false);
                    }}
                    className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded-xl transition-all cursor-pointer ${
                      authMode === 'register'
                        ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/10'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Register
                  </button>
                </div>

                {/* Header Info */}
                <div className="text-center space-y-1 select-none flex flex-col items-center shrink-0">
                  <div className="w-11 h-11 rounded-2xl border border-purple-500/20 overflow-hidden shadow-xl mb-1 bg-black/40 p-1">
                    <ZradxLogo className="w-full h-full" />
                  </div>
                  <h3 className="text-md font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-400 to-purple-400 uppercase tracking-wider">
                    {authMode === 'login' ? 'Welcome Back Gamer' : 'Create Gaming Account'}
                  </h3>
                  <p className="text-[9px] font-mono text-cyan-400 uppercase font-semibold">
                    {authMode === 'login' 
                      ? 'Simulate one-click Google sync or continue with email credentials' 
                      : 'Claim ₹100 Welcome wallet credit instantly on joining'}
                  </p>
                </div>

                {/* ONE-CLICK GOOGLE LOGIN - MAINSTREAM STORE EXPERIENCE */}
                <div className="space-y-2 mt-1">
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={authLoading}
                    className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 bg-slate-900 hover:bg-slate-850 hover:border-cyan-500/40 text-white font-mono text-xs font-black rounded-xl border border-white/5 active:scale-98 transition-all cursor-pointer shadow-lg shadow-black/40 relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-violet-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    {/* Google Multicolor SVG Vector */}
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                    </svg>
                    <span className="uppercase tracking-wider">One-Click Google Login</span>
                    <span className="absolute top-0 right-0 bg-cyan-400 text-[6px] text-black font-extrabold px-1.5 py-0.5 rounded-bl uppercase tracking-tight">FAST</span>
                  </button>

                  <div className="flex items-center gap-2 text-slate-700 py-0.5 select-none">
                    <div className="h-[1px] flex-1 bg-white/5"></div>
                    <span className="text-[8px] font-mono uppercase tracking-widest font-black shrink-0 text-slate-500">or traditional email account</span>
                    <div className="h-[1px] flex-1 bg-white/5"></div>
                  </div>
                </div>

                {/* Sub-method switcher (Password or OTP login system) - Preserves BOTH systems! */}
                <div className="grid grid-cols-2 bg-slate-900 border border-white/5 p-1 rounded-xl text-[9px] font-mono uppercase select-none shrink-0 mb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMethod('otp');
                      setAuthError('');
                    }}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 font-black ${
                      authMethod === 'otp' ? 'bg-indigo-950/80 text-white border border-indigo-500/20 shadow-md shadow-indigo-500/10' : 'text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    📲 Secure OTP Mailer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMethod('password');
                      setAuthError('');
                    }}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 font-black ${
                      authMethod === 'password' ? 'bg-indigo-950/80 text-white border border-indigo-500/20 shadow-md shadow-indigo-500/10' : 'text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    🔑 Passkey Password
                  </button>
                </div>

                {/* RENDER CHOSEN INPUT FORMS */}
                {authMethod === 'password' ? (
                  /* PASSWORD SYSTEM */
                  authMode === 'login' ? (
                    /* LOGIN FORM */
                    <form onSubmit={handlePasswordLogin} className="space-y-3.5 text-left font-sans">
                      <div className="space-y-1.5 text-xs font-mono">
                        <label className="text-[9px] text-slate-500 uppercase font-black">Email or Username</label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                          <input
                            type="text"
                            required
                            placeholder="username or email"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            className="w-full pl-10 pr-3 py-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-xl outline-none text-xs text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs font-mono">
                        <div className="flex justify-between items-center">
                          <label className="text-[9px] text-slate-500 uppercase font-black">Secure Password</label>
                          <button
                            type="button"
                            onClick={() => {
                              setIsForgotPasswordScreen(true);
                              setForgotPasswordEmail(authEmail);
                              setAuthError('');
                            }}
                            className="text-[9px] text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer uppercase font-black"
                          >
                            Forgot Password?
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            placeholder="Enter password"
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            className="w-full pl-10 pr-10 py-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-xl outline-none text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Remember Me & Help Banner Info Standard */}
                      <div className="space-y-2 select-none">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="remember-me"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="w-3.5 h-3.5 bg-slate-900 rounded border-indigo-900 text-cyan-500 focus:ring-0 cursor-pointer"
                          />
                          <label htmlFor="remember-me" className="text-[10px] text-slate-400 uppercase font-semibold font-mono cursor-pointer">
                            Keep me signed in (Remember Me)
                          </label>
                        </div>

                        {/* Standard Website Auth Info Card */}
                        <div className="p-2.5 bg-indigo-950/25 border border-indigo-900/30 rounded-xl space-y-1 text-[8.5px] font-mono uppercase text-slate-400">
                          <p className="font-bold text-cyan-400 flex items-center gap-1">
                            🔐 STRICT AUTHENTICATION CRITERIA
                          </p>
                          <p className="leading-snug">
                            Accounts must be explicitly created under the <span className="text-white font-bold">Register tab</span> first to register inside the secure local database.
                          </p>
                        </div>
                      </div>

                      {authError && <p className="text-[10px] text-pink-500 uppercase font-mono tracking-wide font-black">✕ {authError}</p>}

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full py-2 bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 text-white text-xs font-bold rounded-xl uppercase tracking-wider cursor-pointer font-mono"
                      >
                        {authLoading ? 'Signing in...' : 'Sign In securely'}
                      </button>
                    </form>
                  ) : (
                    /* REGISTRATION FORM */
                    <form onSubmit={handlePasswordSignup} className="space-y-2.5 text-left font-sans">
                      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                        <div className="space-y-1">
                          <label className="text-[8px] text-slate-500 uppercase font-black">Email Address</label>
                          <input
                            type="email"
                            required
                            placeholder="gamer@gmail.com"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            className="w-full p-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-lg outline-none text-[11px] text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] text-slate-500 uppercase font-black">Unique Username</label>
                          <input
                            type="text"
                            required
                            placeholder="Username"
                            value={authUsername}
                            onChange={(e) => setAuthUsername(e.target.value)}
                            className="w-full p-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-lg outline-none text-[11px] text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 font-mono text-xs">
                        <label className="text-[8px] text-slate-500 uppercase font-black">Public display name (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. MasterPro"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          className="w-full p-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-lg outline-none text-[11px] text-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                        <div className="space-y-1">
                          <label className="text-[8px] text-slate-500 uppercase font-black">Password</label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              required
                              placeholder="min 8 chars"
                              value={authPassword}
                              onChange={(e) => setAuthPassword(e.target.value)}
                              className="w-full p-2 pr-8 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-lg outline-none text-[11px] text-white"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                            >
                              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] text-slate-500 uppercase font-black">Confirm Password</label>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            placeholder="Repeat"
                            value={authConfirmPassword}
                            onChange={(e) => setAuthConfirmPassword(e.target.value)}
                            className="w-full p-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-lg outline-none text-[11px] text-white"
                          />
                        </div>
                      </div>

                      {/* Dynamic Password & Registration Verification Deck (Standard Website Feature) */}
                      {authPassword.length > 0 && (
                        <div className="space-y-1.5 p-2.5 bg-slate-900/60 border border-indigo-950 rounded-xl text-[9px] font-mono select-none">
                          <div className="flex justify-between items-center text-slate-400">
                            <span className="uppercase font-bold tracking-wider text-[8px]">Passkey Strength:</span>
                            <span className={`font-black uppercase text-[8px] px-1.5 py-0.5 rounded ${
                              passwordStrengthText === 'Weak' ? 'bg-pink-950/40 text-pink-400' :
                              passwordStrengthText === 'Moderate' ? 'bg-amber-955/40 text-amber-400' :
                              passwordStrengthText === 'Strong' ? 'bg-cyan-950/40 text-cyan-400' :
                              'bg-emerald-950/40 text-emerald-400'
                            }`}>{passwordStrengthText}</span>
                          </div>
                          <div className="h-1 w-full bg-slate-950 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-300 ${passwordStrengthColor} ${passwordStrengthWidth}`} />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-1.5 border-t border-white/5 text-[8px] uppercase font-semibold">
                            <div className="flex items-center gap-1">
                              <span className={isEmailValid ? 'text-emerald-400' : 'text-slate-500'}>
                                {isEmailValid ? '●' : '○'} Valid Email
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className={isUsernameValid ? 'text-emerald-400' : 'text-slate-500'}>
                                {isUsernameValid ? '●' : '○'} Username set
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className={isPasswordMinLength ? 'text-emerald-400' : 'text-slate-500'}>
                                {isPasswordMinLength ? '●' : '○'} 8+ Chars
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className={isPasswordComplex ? 'text-emerald-400' : 'text-slate-500'}>
                                {isPasswordComplex ? '●' : '○'} Letters & Num
                              </span>
                            </div>
                            <div className="flex items-center gap-1 col-span-2">
                              <span className={doPasswordsMatch ? 'text-emerald-400' : 'text-slate-500'}>
                                {doPasswordsMatch ? '●' : '○'} Passwords match
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Terms and Privacy Consent Checklist Checkbox */}
                      <div className="flex items-start gap-2 select-none border border-white/5 p-2 bg-slate-900/45 rounded-xl">
                        <input
                          type="checkbox"
                          id="terms-accepted"
                          checked={termsAccepted}
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="w-3.5 h-3.5 bg-slate-900 rounded border-indigo-900 text-cyan-500 focus:ring-0 cursor-pointer mt-0.5"
                        />
                        <label htmlFor="terms-accepted" className="text-[9px] text-slate-400 leading-normal font-medium font-sans cursor-pointer text-left">
                          I confirm that I agree to the{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setIsAuthModalOpen(false);
                              setActiveTab('terms');
                            }}
                            className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline cursor-pointer"
                          >
                            Terms of Use and Sale
                          </button>{' '}
                          and{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setIsAuthModalOpen(false);
                              setActiveTab('privacy');
                            }}
                            className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline cursor-pointer"
                          >
                            Privacy Policy charter
                          </button>.
                        </label>
                      </div>

                      {authError && <p className="text-[10px] text-pink-500 uppercase font-mono tracking-wide font-black">✕ {authError}</p>}

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full p-2 bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 text-white text-xs font-bold rounded-lg uppercase tracking-wider cursor-pointer font-mono"
                      >
                        {authLoading ? 'Registering...' : 'Complete Registration'}
                      </button>
                    </form>
                  )
                ) : (
                  /* ORIGINAL MOCK OTP SYSTEM FOR BACKWARD COMPATIBILITY */
                  !isOtpSent ? (
                    <form onSubmit={handleSendOtp} className="space-y-3.5 text-left font-mono">
                      {authMode === 'register' && (
                        <div className="space-y-1.5 text-xs">
                          <label className="text-[9px] text-slate-500 uppercase font-black">Public Nickname</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                            <input
                              type="text"
                              required
                              placeholder="e.g. NinjaPlayer"
                              value={authName}
                              onChange={(e) => setAuthName(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-xl outline-none text-xs text-white"
                            />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5 text-xs">
                        <label className="text-[9px] text-slate-500 uppercase font-black">Email Address for OTP</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                          <input
                            type="email"
                            required
                            placeholder="e.g. gamer@gmail.com"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-xl outline-none text-xs text-white"
                          />
                        </div>
                      </div>

                      {authError && <p className="text-[10px] text-pink-500 uppercase font-mono tracking-wide font-black">✕ {authError}</p>}

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full p-2.5 bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 text-white text-xs font-black rounded-xl uppercase tracking-wider cursor-pointer shadow-md shadow-indigo-500/10"
                      >
                        {authLoading ? 'Generating OTP...' : authMode === 'login' ? '🔑 Request Login OTP' : '🎁 Request Registry OTP & Claim ₹100'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyOtpSubmit} className="space-y-4 text-left font-mono">
                      <div className="space-y-1.5 text-xs">
                        <label className="text-[9px] text-slate-500 uppercase font-black block">4-Digit Security Code</label>
                        <div className="relative">
                          <input
                            type="text"
                            required
                            maxLength={4}
                            placeholder="Enter 4-digit code"
                            value={authOtpCode}
                            onChange={(e) => setAuthOtpCode(e.target.value)}
                            className={`w-full px-4 py-2.5 bg-slate-900 border border-indigo-900 focus:border-cyan-400 rounded-xl outline-none text-xs text-white placeholder-slate-600 text-center text-lg tracking-widest ${
                              shouldShake ? 'animate-shake border-pink-500/50' : ''
                            }`}
                          />
                        </div>
                      </div>

                      {authError && <p className="text-[10px] text-pink-500 uppercase tracking-widest font-black">✕ {authError}</p>}

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setIsOtpSent(false)}
                          className="p-2.5 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 text-xs rounded-xl text-slate-400 transition-colors cursor-pointer font-bold uppercase text-[9px]"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={authLoading}
                          className="flex-1 p-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-black rounded-xl uppercase tracking-wider cursor-pointer"
                        >
                          {authLoading ? 'Verifying OTP...' : 'Finalize Secure Sign In'}
                        </button>
                      </div>
                    </form>
                  )
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* LIVE SUPPORT CHAT COORDINATES BOX */}
      <LiveChat currentUser={currentUser} />

    </div>
  );
}

function ChevronRightSmall() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="currentColor" className="w-2.5 h-2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}
