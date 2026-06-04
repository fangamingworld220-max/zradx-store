import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, AlertCircle, PhoneCall, HelpCircle as HelpIcon, Sparkles } from 'lucide-react';

interface FAQItemProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-white/5 py-4 text-left transition-all">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left py-2 font-bold focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-500/50 rounded-lg"
      >
        <span className="text-sm text-slate-200 hover:text-cyan-400 font-semibold transition-colors uppercase tracking-tight">{question}</span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-cyan-400 shrink-0 ml-4 animate-fade-in" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 ml-4" />
        )}
      </button>
      
      {isOpen && (
        <div className="mt-2 text-[11px] text-slate-400 leading-relaxed font-sans pl-1 border-l-2 border-indigo-500/30 animate-fade-in">
          {answer}
        </div>
      )}
    </div>
  );
}

interface SupportCenterProps {
  onGoToContact: () => void;
}

export default function SupportCenter({ onGoToContact }: SupportCenterProps) {
  const faqs = [
    {
      question: "How long does a top-up take to arrive?",
      answer: "Most top-ups (MLBB Diamonds, BGMI UC, FF Diamonds, CoC Gems) are delivered within 60 seconds of a successful payment. During high-traffic events, deliveries can occasionally take up to 10–15 minutes."
    },
    {
      question: "I entered the wrong Player ID. Can I get a refund?",
      answer: "Because in-game currencies are bound directly to the digital character ID provided at checkout and are processed instantly, all completed transactions are permanent. Please double-check your Player ID and Zone ID/Server Tag carefully before finalizing your payment to avoid typos."
    },
    {
      question: "My payment went through, but I haven't received my order. What should I do?",
      answer: "Do not worry! First, check your order status page to see if it is marked as 'Processing' or 'Pending.' If your order has failed or hasn't arrived after 30 minutes, please submit an issue to our support team using the form under Contact Us or contact live chat with your Order ID and a screenshot of your payment receipt."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-left space-y-16">
      
      {/* Header */}
      <div className="text-center space-y-4 py-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 blur-3xl rounded-3xl pointer-events-none select-none"></div>
        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest bg-cyan-950/40 border border-cyan-500/30 px-3 py-1 rounded-full">
          Gamer Assistance & Help Lounge
        </span>
        <h2 className="text-4xl font-extrabold text-white uppercase tracking-tight">
          Help & <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">Support Center</span>
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
          Find rapid resolutions to recurring transaction processes, network inquiries, and security checks.
        </p>
      </div>

      {/* Accordion List Container */}
      <div className="bg-slate-950/40 border border-white/5 p-8 rounded-3xl backdrop-blur-md relative">
        <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
          <HelpCircle className="w-5 h-5 text-cyan-400" />
          <h3 className="text-md font-extrabold text-white uppercase tracking-wide">Frequently Asked Questions (FAQs)</h3>
        </div>

        <div className="divide-y divide-white/5 font-sans">
          {faqs.map((faq, index) => (
            <div key={index}>
              <FAQItem question={faq.question} answer={faq.answer} />
            </div>
          ))}
        </div>
      </div>

      {/* Troubleshooting notice card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Quick Help Guide */}
        <div className="bg-slate-950/40 p-6 rounded-2xl border border-white/5 space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-pink-400" /> Need Quick Troubleshooting?
          </h4>
          <ul className="space-y-2 text-[11px] text-slate-400 leading-relaxed font-mono">
            <li>1. Log in to check active Order Statuses in the Customer Dashboard.</li>
            <li>2. Cross reference the Player ID inside the game platform.</li>
            <li>3. Ensure payment confirmations match the receipt logs.</li>
          </ul>
        </div>

        {/* Action Call Ticket Submit */}
        <div className="bg-gradient-to-br from-indigo-950/20 via-slate-950 to-slate-950 p-6 rounded-2xl border border-indigo-500/15 flex flex-col justify-between space-y-4">
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" /> File a Direct Ticket
            </h4>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              If your inquiry exceeds FAQs or requires transaction settlement reviews, proceed directly to our support pipeline module.
            </p>
          </div>
          
          <button
            onClick={onGoToContact}
            className="w-full text-center p-2.5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:scale-[1.01] transition-all text-slate-950 font-black rounded-xl text-xs uppercase cursor-pointer"
          >
            Go to Ticket Submitter
          </button>
        </div>

      </div>

    </div>
  );
}
