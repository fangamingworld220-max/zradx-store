/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Bot, ShieldAlert, Sparkles } from 'lucide-react';
import { store } from '../lib/firebase';
import { ChatMessage, UserProfile } from '../types';

interface LiveChatProps {
  currentUser: UserProfile | null;
}

export default function LiveChat({ currentUser }: LiveChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeUid = currentUser ? currentUser.uid : 'visitor';
  const activeName = currentUser ? currentUser.displayName : 'Guest Gamer';

  useEffect(() => {
    // Subscribe to database changes
    const fetchChat = () => {
      const data = store.getChat(activeUid);
      setMessages(data);
    };

    fetchChat();
    const unsubscribe = store.subscribe(fetchChat);
    return () => unsubscribe();
  }, [activeUid]);

  // Scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    store.sendChatMessage(
      activeUid,
      inputText,
      activeName,
      currentUser?.role === 'admin' ? 'admin' : 'user'
    );
    setInputText('');
  };

  const selectSuggestion = (text: string) => {
    store.sendChatMessage(
      activeUid,
      text,
      activeName,
      'user'
    );
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans" id="live-chat-wrap">
      {/* Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          id="btn-open-chat"
          className="flex items-center gap-2 p-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-full shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all outline-none border border-cyan-400/30"
        >
          <MessageSquare className="w-6 h-6 animate-pulse" />
          <span className="text-sm font-semibold tracking-wide pr-1 hidden sm:inline">ZRADX Support</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          id="chat-window-card"
          className="w-80 sm:w-96 h-[500px] flex flex-col bg-slate-950/95 backdrop-blur-xl border border-indigo-500/50 rounded-2xl shadow-2xl shadow-purple-500/10 overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 border-b border-indigo-500/30 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-10 h-10 bg-indigo-900/40 rounded-full flex items-center justify-center border border-pink-500">
                  <Bot className="w-5 h-5 text-pink-400" />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border border-slate-950"></div>
              </div>
              <div>
                <h4 className="text-sm font-bold text-white tracking-wide">ZRADX Support Hub</h4>
                <p className="text-[10px] text-indigo-300 font-mono tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                  AGENTS ONLINE
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 px-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-indigo-900 scrollbar-track-transparent">
            {messages.map((msg) => {
              const isMe = (currentUser?.role === 'admin' && msg.sender === 'admin') || 
                           (currentUser?.role !== 'admin' && msg.sender === 'user');
              const isSystem = msg.sender === 'system';

              if (isSystem) {
                return (
                  <div key={msg.id} className="flex gap-2 justify-start max-w-[85%]">
                    <div className="w-6 h-6 bg-pink-950/50 rounded-full border border-pink-500/40 flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                    </div>
                    <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900/60 border border-indigo-500/20 rounded-2xl p-3 text-xs text-indigo-100">
                      <div className="font-mono text-[9px] text-pink-400 uppercase font-bold mb-1">Bot Support</div>
                      <div>{msg.text}</div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-3 text-xs ${
                      isMe
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-tr-none shadow-md shadow-indigo-600/10'
                        : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none'
                    }`}
                  >
                    {!isMe && (
                      <p className="font-mono text-[9px] text-indigo-400 font-bold mb-1">
                        {msg.senderName}
                      </p>
                    )}
                    <p className="leading-relaxed break-words">{msg.text}</p>
                    <span className="block text-[8px] text-right text-slate-400 mt-1 uppercase">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* suggestions logic */}
          {messages.length < 3 && (
            <div className="px-4 py-2 border-t border-indigo-950/50 space-y-1.5">
              <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Frequently Asked</p>
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={() => selectSuggestion("How to buy MLBB Diamonds?")}
                  className="p-1 px-2.5 bg-slate-900 hover:bg-indigo-950 border border-indigo-900/40 rounded-full text-[10px] text-indigo-300 font-medium transition-colors cursor-pointer"
                >
                  MLBB Diamond Topup?
                </button>
                <button
                  onClick={() => selectSuggestion("How can I sell custom game accounts?")}
                  className="p-1 px-2.5 bg-slate-900 hover:bg-indigo-950 border border-indigo-900/40 rounded-full text-[10px] text-indigo-300 font-medium transition-colors cursor-pointer"
                >
                  Sell Game Accounts?
                </button>
                <button
                  onClick={() => selectSuggestion("What active Coupon code can I play with?")}
                  className="p-1 px-2.5 bg-slate-900 hover:bg-indigo-950 border border-indigo-900/40 rounded-full text-[10px] text-indigo-300 font-medium transition-colors cursor-pointer"
                >
                  Coupon Codes?
                </button>
              </div>
            </div>
          )}

          {/* Send Input */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-slate-900/80 border-t border-indigo-950/80 flex gap-2 items-center"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-slate-950/80 border border-indigo-500/20 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none transition-all font-sans"
            />
            <button
              type="submit"
              className="p-2.5 bg-indigo-600 hover:bg-indigo-500 hover:scale-105 active:scale-95 text-white rounded-xl transition-all cursor-pointer shadow-indigo-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Community redirects footer */}
          <div className="p-2 bg-indigo-950/15 border-t border-indigo-950 text-center flex items-center justify-center gap-4 text-[10px] text-indigo-300 font-semibold uppercase tracking-wider font-mono">
            <a href="https://wa.me/911234567890" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 flex items-center gap-1">
              WhatsApp Support
            </a>
            <span className="text-slate-800">|</span>
            <a href="https://discord.gg/zradx" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400 flex items-center gap-1">
              Discord Server
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
