import React, { useState, useEffect } from 'react';
import { Mail, Clock, Send, Upload, Shield, Sparkles, FileText, CheckCircle, HelpCircle, BadgeAlert } from 'lucide-react';
import { store } from '../lib/firebase';
import { SupportTicket, UserProfile } from '../types';

interface ContactUsProps {
  currentUser: UserProfile | null;
}

export default function ContactUs({ currentUser }: ContactUsProps) {
  // Form coordinates
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [gameName, setGameName] = useState<'MLBB' | 'CoC' | 'Free Fire' | 'BGMI' | 'Other'>('MLBB');
  const [playerId, setPlayerId] = useState('');
  const [orderId, setOrderId] = useState('');
  const [message, setMessage] = useState('');
  
  // Attachment state variables
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentData, setAttachmentData] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  // Status flags
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Active User Tickets
  const [userTickets, setUserTickets] = useState<SupportTicket[]>([]);

  useEffect(() => {
    // Populate form fields if logged in
    if (currentUser) {
      setFullName(currentUser.displayName || '');
      setEmail(currentUser.email || '');
    }
    fetchUserTickets();
    const unsubscribe = store.subscribe(fetchUserTickets);
    return () => unsubscribe();
  }, [currentUser]);

  const fetchUserTickets = () => {
    const list = store.getTickets(currentUser?.uid || 'visitor');
    setUserTickets(list.sort((a,b) => b.createdAt.localeCompare(a.createdAt)));
  };

  const handleFileUpload = (file: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("File exceeds the maximum limit of 5MB.");
      return;
    }
    
    setAttachmentName(file.name);
    setErrorMsg('');

    // Convert file to Data URL
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setAttachmentData(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  // Drag Support UI handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!fullName.trim() || !email.trim() || !playerId.trim() || !message.trim()) {
      setErrorMsg("Please fill out all required fields marked with *");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      try {
        store.submitTicket({
          userUid: currentUser?.uid || 'visitor',
          fullName,
          email,
          gameName,
          playerId,
          orderId: orderId.trim() || undefined,
          message,
          attachmentUrl: attachmentData || undefined,
        });

        setSuccessMsg("Support ticket successfully submitted! Our administrators are active 24/7 to resolve this.");
        // Clear non-user fields
        setPlayerId('');
        setOrderId('');
        setMessage('');
        setAttachmentName('');
        setAttachmentData('');
      } catch (err: any) {
        setErrorMsg("Failed to submit ticket. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }, 1200);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 text-left space-y-16">
      
      {/* Header Banner */}
      <div className="text-center space-y-4 py-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 blur-3xl rounded-3xl pointer-events-none select-none"></div>
        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest bg-cyan-950/40 border border-cyan-500/30 px-3 py-1 rounded-full">
          GCR Secured Arbitration Hub
        </span>
        <h2 className="text-4xl font-extrabold text-white uppercase tracking-tight">
          Contact the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">zradx Team</span>
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
          Need order settlements? Require partnership contracts? We deploy highly dedicated support mechanics to serve you 24 hours daily.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Column: Coordinates Information Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-950/40 border border-white/5 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden space-y-6">
            <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-cyan-600/5 blur-[80px] rounded-full pointer-events-none"></div>
            
            <div className="space-y-1">
              <h3 className="text-md font-extrabold text-white uppercase tracking-wider">Liaison Coordinates</h3>
              <p className="text-[11px] text-slate-500">Secure digital gates of communication.</p>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="p-4 bg-slate-900/60 border border-white/5 rounded-2xl flex items-start gap-3">
                <Mail className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-[10px] text-slate-400 uppercase font-black">Customer Support Email</h4>
                  <a href="mailto:support@zradx.com" className="text-cyan-300 hover:text-cyan-400 transition-colors block mt-0.5 text-xs font-extrabold">
                    support@zradx.com
                  </a>
                </div>
              </div>

              <div className="p-4 bg-slate-900/60 border border-white/5 rounded-2xl flex items-start gap-3">
                <Shield className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-[10px] text-slate-400 uppercase font-black">Business & Partnerships</h4>
                  <a href="mailto:business@zradx.com" className="text-purple-300 hover:text-purple-400 transition-colors block mt-0.5 text-xs font-extrabold">
                    business@zradx.com
                  </a>
                </div>
              </div>

              <div className="p-4 bg-slate-900/60 border border-white/5 rounded-2xl flex items-start gap-3">
                <Clock className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-[10px] text-slate-400 uppercase font-black">Support Hours</h4>
                  <p className="text-slate-300 block mt-0.5 font-sans font-semibold">
                    24 Hours a day, 7 Days a week
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 bg-gradient-to-r from-purple-950/10 via-slate-950 to-slate-950 rounded-2xl border border-white/5 space-y-2">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wide">Instant SLA Support Reply</h4>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Ticket submissions bind with state-of-the-art notifications to our administrators. Check ticket responses under your active listings.
            </p>
          </div>
        </div>

        {/* Right Column: Interactive Ticket Submitter Form */}
        <div className="lg:col-span-8 space-y-8">
          
          <div className="bg-slate-950/40 border border-white/5 p-8 rounded-3xl backdrop-blur-md relative">
            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h3 className="text-md font-bold text-white uppercase tracking-wide">Submit a Ticket</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 text-xs font-mono">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 uppercase font-black">Full Name <span className="text-pink-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Liam Cross"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 focus:border-cyan-400 rounded-xl outline-none text-white text-xs placeholder-slate-650"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 uppercase font-black">Email Address <span className="text-pink-500">*</span></label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. liam@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 focus:border-cyan-400 rounded-xl outline-none text-white text-xs placeholder-slate-655"
                  />
                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Game Name Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-black">Game Name <span className="text-pink-500">*</span></label>
                  <select
                    value={gameName}
                    onChange={(e) => setGameName(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 focus:border-cyan-400 rounded-xl outline-none text-white text-xs uppercase"
                  >
                    <option value="MLBB">MLBB (Mobile Legends)</option>
                    <option value="CoC">Clash of Clans</option>
                    <option value="Free Fire">Free Fire</option>
                    <option value="BGMI">BGMI</option>
                    <option value="Other">Other Category</option>
                  </select>
                </div>

                {/* Player ID */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-black">Player ID / Game UID <span className="text-pink-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 512345678 (Zone 1234)"
                    value={playerId}
                    onChange={(e) => setPlayerId(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 focus:border-cyan-400 rounded-xl outline-none text-white text-xs placeholder-slate-600"
                  />
                </div>

                {/* Order ID */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-black">Order ID <span className="text-slate-500">(Optional)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. ord_z73bx29"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="w-full p-2.5 bg-slate-900 border border-white/10 focus:border-cyan-400 rounded-xl outline-none text-white text-xs placeholder-slate-700"
                  />
                </div>

              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-black">Message / Description of Issue <span className="text-pink-500">*</span></label>
                <textarea
                  required
                  rows={4}
                  placeholder="Explain your payment/delivery discrepancy or business partnership brief..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3 bg-slate-900 border border-white/10 focus:border-cyan-400 rounded-xl outline-none text-white text-xs placeholder-slate-600 resize-none leading-relaxed"
                ></textarea>
              </div>

              {/* Attachment Uploader Area */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-black">Attachment Uploader <span className="text-slate-500">(Receipt, Screenshot)</span></label>
                
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all flex flex-col items-center justify-center space-y-2 cursor-pointer relative ${
                    isDragging 
                      ? 'border-cyan-400 bg-cyan-950/20' 
                      : attachmentName 
                        ? 'border-emerald-500/40 bg-emerald-950/5' 
                        : 'border-white/10 hover:border-cyan-500/25 bg-slate-900/40'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  
                  {attachmentName ? (
                    <>
                      {attachmentData && (
                        <img 
                          src={attachmentData} 
                          alt="Screenshot upload" 
                          className="w-20 h-20 object-cover rounded-xl border border-emerald-500/40 mb-2 shadow-lg"
                        />
                      )}
                      <p className="text-emerald-400 text-xs font-bold font-sans flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> {attachmentName}
                      </p>
                      <p className="text-[10px] text-slate-500">File attached successfully. Click or drag to replace.</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-slate-500" />
                      <p className="text-slate-300 text-[11px] font-semibold">
                        Drag and drop your screenshot here, or <span className="text-cyan-400">browse</span>
                      </p>
                      <p className="text-[9px] text-slate-500">Max size 5MB (PNG, JPG, WEBP formats supported)</p>
                    </>
                  )}
                </div>
              </div>

              {/* Message indicators */}
              {errorMsg && (
                <div className="p-3.5 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-2xl text-[11px] font-sans flex items-center gap-2">
                  <BadgeAlert className="w-4 h-4 shrink-0" /> {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-[11px] font-sans flex items-center gap-2 animate-fade-in">
                  <CheckCircle className="w-4 h-4 shrink-0" /> {successMsg}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full p-3.5 bg-gradient-to-r from-cyan-500 via-indigo-650 to-purple-600 hover:scale-[1.01] text-white text-xs font-bold rounded-xl uppercase tracking-wider cursor-pointer shadow-lg shadow-indigo-600/10 select-none flex items-center justify-center gap-2"
              >
                {isSubmitting ? 'Pushing Ticket Coordinates...' : 'Submit Support Ticket'} <Send className="w-4 h-4" />
              </button>

            </form>
          </div>

          {/* Submitted Active Tickets List Tracker */}
          {userTickets.length > 0 && (
            <div className="bg-slate-950/40 border border-white/5 p-8 rounded-3xl backdrop-blur-md relative space-y-6">
              <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                <FileText className="w-5 h-5 text-purple-400" />
                <h3 className="text-md font-bold text-white uppercase tracking-wide">Your Submitted Tickets Tracker</h3>
              </div>

              <div className="space-y-4">
                {userTickets.map(ticket => (
                  <div key={ticket.id} className="p-5 rounded-2xl border border-white/5 bg-slate-900/60 font-mono text-left space-y-3 relative overflow-hidden">
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2">
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-500 uppercase font-black">TICKET ID:</span>
                        <h4 className="text-xs text-cyan-300 font-extrabold uppercase shrink-0">#{ticket.id.toUpperCase()}</h4>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-slate-500 font-black uppercase">STATUS:</span>
                        <span className={`p-0.5 px-2 rounded text-[7px] font-bold uppercase shrink-0 ${
                          ticket.status === 'resolved' 
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' 
                            : ticket.status === 'processing' 
                              ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400' 
                              : 'bg-indigo-505/10 border border-indigo-505/30 text-cyan-400'
                        }`}>
                          {ticket.status}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 border-b border-white/5 pb-3">
                      <div>
                        <span className="text-[8px] text-slate-600 font-black uppercase block">GAME:</span>
                        <span className="text-white font-bold">{ticket.gameName}</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-slate-600 font-black uppercase block">PLAYER ID:</span>
                        <span className="text-white font-bold">{ticket.playerId}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[8px] text-slate-600 font-black uppercase block">YOUR MESSAGE:</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{ticket.message}</p>
                    </div>

                    {ticket.attachmentUrl && (
                      <div className="pt-2">
                        <span className="text-[8px] text-slate-600 font-black uppercase block mb-1">ATTACHED RECEIPT:</span>
                        <img 
                          src={ticket.attachmentUrl} 
                          alt="Ticket Attachment" 
                          className="w-32 h-20 object-cover rounded-lg border border-white/5 shadow-md"
                        />
                      </div>
                    )}

                    {ticket.adminReply ? (
                      <div className="p-3 bg-purple-950/10 border border-purple-500/15 rounded-xl space-y-1 mt-2">
                        <span className="text-[9px] text-purple-400 font-black uppercase block">ADMIN RESPONSE:</span>
                        <p className="text-[11px] text-purple-200 font-sans leading-relaxed">{ticket.adminReply}</p>
                      </div>
                    ) : (
                      <p className="text-[9px] text-slate-600 uppercase pt-1">⏳ Waiting for administrative review response...</p>
                    )}

                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
