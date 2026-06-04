import React from 'react';
import { Eye, ShieldCheck, Database, FileText } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-left space-y-12">
      
      {/* Header Panel */}
      <div className="text-center space-y-4 py-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 blur-3xl rounded-3xl pointer-events-none select-none"></div>
        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest bg-cyan-950/40 border border-cyan-500/30 px-3 py-1 rounded-full">
          Data Security Charter
        </span>
        <h2 className="text-4xl font-extrabold text-white uppercase tracking-tight">
          Privacy <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Policy</span>
        </h2>
        <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wide">
          Last Updated: May 2026
        </div>
      </div>

      {/* Intro descriptive text */}
      <div className="p-6 bg-slate-950/40 border border-white/5 rounded-2xl text-xs text-slate-300 leading-relaxed font-sans mt-6">
        At <strong>zradx</strong>, we value your privacy and are committed to safeguarding your personal data. This Privacy Policy outlines how we collect, use, and protect your information when you utilize our top-up marketplace.
      </div>

      {/* Policy Details */}
      <div className="space-y-8 text-xs text-slate-350">
        
        {/* Section 1 */}
        <div className="bg-slate-955/20 border border-white/5 p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            1. Information We Collect
          </h3>
          <p className="leading-relaxed">
            To fulfill your orders efficiently, we collect minimal but necessary information:
          </p>
          <ul className="space-y-3 pl-4 border-l border-white/10 mt-2">
            <li className="leading-relaxed">
              <strong className="text-slate-200 uppercase tracking-wider text-[10px] block mb-0.5">Account / Checkout Details:</strong> 
              Email address and mobile phone number for sending order receipts and updates.
            </li>
            <li className="leading-relaxed">
              <strong className="text-slate-200 uppercase tracking-wider text-[10px] block mb-0.5">In-Game Information:</strong> 
              Game User IDs, Zone IDs, Character Tags, and Region settings to ensure the top-up reaches the correct account.
            </li>
            <li className="leading-relaxed">
              <strong className="text-slate-250 uppercase tracking-wider text-[10px] block mb-0.5">Transaction Data:</strong> 
              Payment confirmation logs. <span className="text-cyan-400 font-semibold">Note: zradx does not store your direct credit card numbers or net banking passwords.</span> All payments are processed securely via encrypted third-party payment gateways.
            </li>
          </ul>
        </div>

        {/* Section 2 */}
        <div className="bg-slate-955/20 border border-white/5 p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Database className="w-4 h-4 text-purple-400" />
            2. How We Use Your Data
          </h3>
          <p className="leading-relaxed">
            We use the collected information exclusively to:
          </p>
          <ul className="space-y-2.5 pl-4 border-l border-white/10 mt-2 list-disc">
            <li className="leading-relaxed">Process, verify, and complete your in-game top-up requests inside active APIs.</li>
            <li className="leading-relaxed">Provide customer support, SLA resolving and transaction discrepancy errors.</li>
            <li className="leading-relaxed">Detect, investigate, and prevent fraudulent actions or unauthorized account access.</li>
          </ul>
        </div>

        {/* Section 3 */}
        <div className="bg-slate-955/20 border border-white/5 p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            3. Data Sharing
          </h3>
          <p className="leading-relaxed text-slate-300">
            <strong>zradx will never sell your personal information to third parties.</strong> We only share data with authorized game distribution partners (APIs) and payment gateways to the extent necessary to complete your purchase. We comply with all local and international data protection laws to ensure your information remains strictly confidential.
          </p>
        </div>

      </div>

      {/* Safety Sign off */}
      <div className="p-6 bg-gradient-to-r from-cyan-950/10 via-slate-950 to-indigo-950/10 rounded-2xl border border-white/5 text-center text-[10px] font-mono text-slate-500">
        🔒 YOUR GAMER RESIDUE INFORMATION STAYS PROTECTED FOREVER
      </div>

    </div>
  );
}
