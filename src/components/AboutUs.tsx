import React from 'react';
import { Shield, Zap, Globe, Users, Target, ShieldCheck } from 'lucide-react';

export default function AboutUs() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-left space-y-16">
      
      {/* Hero Header */}
      <div className="text-center space-y-4 relative py-8">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 blur-3xl rounded-3xl pointer-events-none select-none"></div>
        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest bg-cyan-950/40 border border-cyan-500/30 px-3 py-1 rounded-full">
          The Esports Nexus Covenant
        </span>
        <h2 className="text-4xl font-extrabold text-white uppercase tracking-tight">
          Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">zradx</span>
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
          Bridging the gap between esports athletes and ultimate victory. Delivering certified diamonds, uc, gems, and credits at lightning speed.
        </p>
      </div>

      {/* Origin Narrative Block */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-slate-950/40 border border-white/5 p-8 rounded-3xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-purple-600/5 blur-[80px] rounded-full pointer-events-none"></div>
        
        <div className="md:col-span-12 space-y-4">
          <h3 className="text-lg font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-400" /> Who We Are
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            At <strong>zradx</strong>, we believe that nothing should stand between a gamer and their next epic victory. 
            Founded by passionate gamers for the global gaming community, zradx is a premier digital marketplace dedicated to providing lightning-fast, secure, and affordable in-game top-ups, vouchers, and gaming utilities.
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Whether you are pushing your rank in <strong>Mobile Legends (MLBB)</strong>, building an unstoppable village in <strong>Clash of Clans (CoC)</strong>, 
            hunting for Booyahs in <strong>Free Fire (FF)</strong>, or dropping into Erangel for a chicken dinner in <strong>BGMI</strong>, we’ve got your back. 
            We bridge the gap between you and your favorite mobile titles, delivering Diamonds, Gems, UC, and bundles straight to your player profile within seconds.
          </p>
        </div>
      </div>

      {/* Why Choose zradx? (The Core Trust Features Grid) */}
      <div className="space-y-8">
        <div className="text-center">
          <span className="text-[9px] font-mono text-cyan-400 tracking-widest uppercase">CORE VALUES</span>
          <h3 className="text-xl font-bold text-white uppercase mt-1">Why Choose zradx?</h3>
          <p className="text-xs text-slate-500">How we achieve premium standards in esports commerce.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Instant Fulfillment */}
          <div className="bg-gradient-to-br from-cyan-950/10 to-slate-950/30 p-6 rounded-2xl border border-white/5 hover:border-cyan-500/20 transition-all group relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl group-hover:bg-cyan-500/10 transition-colors"></div>
            <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-4 text-cyan-400">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Instant Fulfillment</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed block">
              Our automated system integrates directly with authorized game distribution channels to deliver your in-game currencies almost instantly after checkout.
            </p>
          </div>

          {/* Card 2: Bank-Grade Security */}
          <div className="bg-gradient-to-br from-purple-950/11 to-slate-950/30 p-6 rounded-2xl border border-white/5 hover:border-purple-500/20 transition-all group relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-colors"></div>
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center mb-4 text-purple-400">
              <Shield className="w-5 h-5" />
            </div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Bank-Grade Security</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed block">
              Your safety is our top priority. zradx uses industry-standard encryption protocols and trusted local/global payment gateways to ensure your transactions are 100% secure.
            </p>
          </div>

          {/* Card 3: Tailored for Local Gamers */}
          <div className="bg-gradient-to-br from-pink-950/10 to-slate-950/30 p-6 rounded-2xl border border-white/5 hover:border-pink-500/20 transition-all group relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-pink-500/5 rounded-full blur-xl group-hover:bg-pink-500/10 transition-colors"></div>
            <div className="h-10 w-10 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center mb-4 text-pink-400">
              <Globe className="w-5 h-5" />
            </div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Tailored for Local Gamers</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed block">
              We celebrate regional gaming communities by supporting local currencies and the most convenient payment methods available in your region.
            </p>
          </div>

        </div>
      </div>

      {/* Safety Shield trust block */}
      <div className="p-6 bg-gradient-to-r from-cyan-950/10 via-slate-950 to-indigo-950/10 rounded-2xl border border-cyan-500/15 text-center flex flex-col items-center space-y-3">
        <ShieldCheck className="w-10 h-10 text-cyan-400 animate-pulse" />
        <h4 className="text-xs font-extrabold text-white uppercase tracking-wide">Fully Authorised Digital Pipeline</h4>
        <p className="text-[11px] text-slate-400 max-w-lg leading-relaxed">
          Through tight APIs connecting verified publishing agents, your gamer coordinates are routed safely. Credits push automatically inside game architectures with zero risk of bans.
        </p>
      </div>

    </div>
  );
}
