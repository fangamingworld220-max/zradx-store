import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, ArrowRight, RotateCw, Sparkles, LogIn, CheckCircle2, Zap, Hourglass, Gamepad2 } from 'lucide-react';
import { store } from '../lib/firebase';
import { UserProfile } from '../types';

interface StorefrontLandingProps {
  onSuccess: (user: UserProfile) => void;
  onOpenStandardAuth: () => void;
}

export default function StorefrontLanding({ onSuccess, onOpenStandardAuth }: StorefrontLandingProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const user = await store.loginWithGoogle();
      setTimeout(() => {
        onSuccess(user);
      }, 500);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Google Auth Popup closed or failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const offers = [
    {
      game: 'MLBB',
      desc: 'Cheap Diamonds & Maxed / Ranked Accounts',
      color: 'from-blue-500 to-cyan-400',
      tag: 'Diamonds & Elite Accounts'
    },
    {
      game: 'Free Fire',
      desc: 'Instant Diamonds & Premium Accounts',
      color: 'from-orange-500 to-red-500',
      tag: 'Fast Pouches & Skins'
    },
    {
      game: 'BGMI',
      desc: 'Fast UC Top-ups & High-Tier Accounts',
      color: 'from-amber-400 to-yellow-600',
      tag: 'UC Packs & Rank Push'
    },
    {
      game: 'Clash of Clans',
      desc: 'Instant Gems & High-Level TH Accounts',
      color: 'from-emerald-500 to-teal-400',
      tag: 'Base Gems & Maxed TH'
    }
  ];

  return (
    <div 
      className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden text-left max-w-5xl mx-auto space-y-12"
      id="gated-storefront-wrapper"
    >
      {/* Absolute Ambient Layer */}
      <div className="absolute inset-0 bg-radial-gradient(ellipse_at_center, rgba(3,5,8,0.3)_0%, rgba(3,5,8,0.95)_100%) z-0 pointer-events-none" />
      
      {/* Ambient glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none select-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none select-none" />

      {/* Main Promo card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full bg-slate-950/40 border border-white/10 p-6 sm:p-10 rounded-[32px] backdrop-blur-xl shadow-[0_24px_50px_rgba(0,0,0,0.6)] relative z-10 flex flex-col md:flex-row gap-8 items-center"
        id="storefront-main-card"
      >
        {/* Left Panel: Big Storefront Picture */}
        <div className="w-full md:w-1/2 space-y-4" id="storefront-photo-frame">
          <div className="relative group rounded-2xl overflow-hidden border border-white/10 shadow-[0_10px_30px_rgb(0,0,0,0.5)] bg-slate-900 aspect-video md:aspect-[4/3]">
            <img 
              src="/src/assets/images/regenerated_image_1780125451808.webp" 
              alt="Official ZRADX Storefront" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 select-none pointer-events-none"
              id="storefront-cover-image"
              referrerPolicy="no-referrer"
            />
            
            {/* Dark gradient overlay over photo */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            
            {/* Small active badge overlay */}
            <div className="absolute top-4 left-4 p-1 px-3 bg-slate-950/80 backdrop-blur-md rounded-full border border-cyan-500/30 text-[8px] font-mono font-black text-cyan-400 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
              <span>STOREFRONT ACTIVE</span>
            </div>

            {/* Bottom title overlay within photo */}
            <div className="absolute bottom-4 left-4 right-4">
              <p className="text-[9px] font-mono text-purple-400 uppercase font-black tracking-widest leading-none mb-1">GLOBAL OUTPOST</p>
              <h4 className="text-sm font-black text-white uppercase tracking-tight">Verified ZRADX Gaming Portal</h4>
            </div>
          </div>
          
          <div className="text-[10px] font-mono text-slate-500 flex justify-between px-1">
            <span>OUTPOST COORDINATES: CH-3000</span>
            <span>LICENSED SECURE TRANSIT</span>
          </div>
        </div>

        {/* Right Active Call to Action Gate */}
        <div className="w-full md:w-1/2 flex flex-col justify-between py-2 space-y-6" id="storefront-action-panel">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-cyan-400 uppercase font-black tracking-widest bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-full flex items-center gap-1">
                <RocketIcon className="w-3 h-3 text-cyan-400 animate-bounce" />
                <span>WELCOME TO ZRADX STORE</span>
              </span>
              <span className="text-[9px] font-mono text-purple-400 uppercase font-black tracking-widest bg-purple-500/10 border border-purple-500/20 px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-purple-400" /> ESCROW ASSURED
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight leading-none antialiased">
              Enter the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400">ZRADX</span> Storefront
            </h2>
            
            <div className="space-y-2 text-slate-350 pr-1">
              <p className="text-xs font-black text-cyan-300 uppercase tracking-wide leading-snug">
                🚀 Level up your gaming experience instantly!
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                We are your trusted, 100% secure shop for top-tier gaming currencies and premium accounts. Whether you are looking to pull the latest skins or skip the grind with a stacked account, we've got you covered.
              </p>
            </div>
          </div>

          {/* Social Sign In Triggers */}
          <div className="space-y-4 pt-1" id="storefront-buttons-container">
            {errorMsg && (
              <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-[10px] leading-relaxed text-red-300 select-none">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-between py-3.5 px-5 bg-gradient-to-r from-cyan-550 via-indigo-650 to-indigo-750 hover:from-cyan-500 hover:via-indigo-600 hover:to-indigo-700 hover:scale-[1.01] active:scale-[0.99] hover:shadow-[0_0_20px_rgba(33,150,243,0.15)] text-white font-mono text-xs font-black rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/10 select-none border border-cyan-400/40 uppercase tracking-wider group relative overflow-hidden"
              id="storefront-google-signin"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex items-center gap-3 relative z-10">
                <svg className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                <span>Get Started with Google</span>
              </div>

              <div className="relative z-10 flex items-center justify-center">
                {loading ? (
                  <RotateCw className="w-4 h-4 animate-spin text-cyan-300" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-cyan-300 group-hover:translate-x-1.5 transition-transform duration-350 ease-out" />
                )}
              </div>
            </button>

            {/* Standard Login Trigger Helper */}
            <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono px-1 select-none">
              <span>Secure OAuth Protection</span>
              <button
                type="button"
                onClick={onOpenStandardAuth}
                className="hover:text-cyan-400 transition-colors uppercase font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>Other login methods</span>
                <LogIn className="w-3 h-3 text-cyan-400/80" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Structured "What We Offer" Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full space-y-6 z-10"
        id="storefront-offers-section"
      >
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-yellow-400 text-lg">✨</span>
            <h3 className="text-sm font-black text-white uppercase tracking-wider font-mono">What We Offer</h3>
          </div>
          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest hidden sm:inline">AUTHENTICATED STOCK</span>
        </div>

        {/* 2x2 Grid for standard games */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {offers.map((offer, index) => (
            <div 
              key={offer.game}
              className="bg-slate-950/20 border border-white/5 hover:border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 group hover:bg-slate-900/40 relative overflow-hidden text-left"
            >
              {/* Subtle back glowing accent */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/[0.02] rounded-full blur-xl group-hover:bg-cyan-500/[0.04] transition-colors" />
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-white uppercase tracking-wide font-mono flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${offer.color}`} />
                    {offer.game}
                  </h4>
                  <span className="text-[8px] font-mono text-slate-500 uppercase font-bold bg-white/[0.03] px-2 py-0.5 rounded-full border border-white/5">
                    {offer.tag}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-normal font-sans">
                  {offer.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Bottom Assured Delivery values banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="w-full bg-gradient-to-r from-cyan-950/15 via-indigo-950/15 to-purple-950/15 border border-white/5 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 z-10"
        id="storefront-trust-banner"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
          </div>
          <div className="text-left">
            <p className="text-[9px] font-mono text-slate-500 uppercase font-black tracking-widest leading-none mb-1">SERVICE PROMISE</p>
            <p className="text-xs font-black text-white uppercase tracking-tight">Fast Delivery • Secure Payments • 24/7 Support</p>
          </div>
        </div>
        
        <div className="text-right flex items-center gap-2">
          <span className="text-[10px] font-black text-cyan-300 font-mono uppercase tracking-widest pl-2">
            Shop now and dominate the battlefield!
          </span>
          <span className="text-cyan-400 text-xs">⚡</span>
        </div>
      </motion.div>
    </div>
  );
}

// Simple internal helper icon for Welcome tag
function RocketIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

