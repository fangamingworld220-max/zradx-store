import React from 'react';
import { Gavel, CheckCircle2, ShieldAlert, Award } from 'lucide-react';

export default function TermsOfUse() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-left space-y-12">
      
      {/* Header Panel */}
      <div className="text-center space-y-4 py-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 blur-3xl rounded-3xl pointer-events-none select-none"></div>
        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest bg-cyan-950/40 border border-cyan-500/30 px-3 py-1 rounded-full">
          Legal Framework Covenant
        </span>
        <h2 className="text-4xl font-extrabold text-white uppercase tracking-tight">
          Terms of <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">Use and Sale</span>
        </h2>
        <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wide">
          Last Updated: May 2026
        </div>
      </div>

      {/* Intro Description */}
      <div className="p-6 bg-slate-950/40 border border-white/5 rounded-2xl text-xs text-slate-300 leading-relaxed font-sans mt-6">
        Welcome to zradx (the "Website"). By accessing our platform, registering an account, or purchasing any in-game virtual currencies (including but not limited to MLBB Diamonds, CoC Gems, Free Fire Diamonds, BGMI UC), you agree to comply with and be bound by the following terms and conditions.
      </div>

      {/* Core Terms Modules */}
      <div className="space-y-8">
        
        {/* Section 1 */}
        <div className="bg-slate-955/20 border border-white/5 p-6 rounded-2xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <span className="p-1 px-2.5 bg-cyan-500/10 text-cyan-400 rounded-lg text-xs font-mono">1</span> 
            User Eligibility & Account Responsibilities
          </h3>
          <div className="pl-4 border-l border-white/10 space-y-3 text-slate-350">
            <p className="leading-relaxed">
              You must provide accurate, current, and complete information during the checkout or account registration process.
            </p>
            <p className="leading-relaxed font-semibold text-slate-300">
              ⚠️ You are solely responsible for ensuring the accuracy of the Player ID, User ID, Character Name, or Server Tag entered. zradx is not liable for items sent to the wrong account due to user typo inputs.
            </p>
          </div>
        </div>

        {/* Section 2 */}
        <div className="bg-slate-955/20 border border-white/5 p-6 rounded-2xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <span className="p-1 px-2.5 bg-cyan-500/10 text-cyan-400 rounded-lg text-xs font-mono">2</span> 
            Terms of Sale & Digital Content
          </h3>
          <div className="pl-4 border-l border-white/10 space-y-3 text-slate-350">
            <h4 className="font-extrabold text-slate-200 uppercase tracking-tight text-[10px]">A. Digital Nature of Assets</h4>
            <p className="leading-relaxed">
              All products sold on zradx are digital, non-tangible assets.
            </p>
            
            <h4 className="font-extrabold text-slate-200 uppercase tracking-tight text-[10px] mt-2">B. Strict Refund Protocol</h4>
            <p className="leading-relaxed text-indigo-300 font-semibold font-sans">
              No Refunds or Exchanges: Due to the instant nature of digital top-ups, all sales are final once the API successfully pushes the game credits to the designated Player ID. Refunds are only evaluated if zradx fails to deliver the product due to a system-wide or provider error.
            </p>
            
            <h4 className="font-extrabold text-slate-200 uppercase tracking-tight text-[10px] mt-2">C. Price Adjustments</h4>
            <p className="leading-relaxed">
              Prices are subject to change at any time without prior notice due to publisher pricing adjustments or currency exchange fluctuations.
            </p>
          </div>
        </div>

        {/* Section 3 */}
        <div className="bg-slate-955/20 border border-white/5 p-6 rounded-2xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <span className="p-1 px-2.5 bg-pink-500/10 text-pink-400 rounded-lg text-xs font-mono">3</span> 
            Prohibited Activities
          </h3>
          <div className="pl-4 border-l border-pink-500/20 space-y-3 text-slate-350">
            <p className="leading-relaxed border border-pink-500/15 p-3.5 bg-pink-950/10 rounded-xl text-pink-300 font-medium">
              🚨 Any attempt to reverse engineer the website, bypass payment gateways, exploit bugs, or engage in credit card fraud/chargebacks will result in an immediate, permanent ban from zradx, and your details will be reported to legal authorities.
            </p>
          </div>
        </div>

      </div>

      {/* Trust Sign off */}
      <div className="p-6 bg-gradient-to-r from-cyan-950/10 via-slate-950 to-indigo-950/10 rounded-2xl border border-white/5 text-center text-[10px] font-mono text-slate-500">
        🛡️ ENFORCED BY ZRADX SECURE TRANSACTION PROTOCOLS • EST. 2026
      </div>

    </div>
  );
}
