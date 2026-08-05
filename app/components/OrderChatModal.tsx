'use client';
import { useState, useEffect, useRef } from 'react';
import { X, Send, MessageSquare, Store, User as UserIcon, CheckCircle2, Clock } from 'lucide-react';
import { Order, User, Message } from '../types';
import { loadMessages, saveMessage } from '../data';

interface Props {
  order: Order;
  currentUser: User;
  onClose: () => void;
}

export default function OrderChatModal({ order, currentUser, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history or initialize welcome message
  useEffect(() => {
    let history = loadMessages(order.id);
    if (history.length === 0) {
      const welcomeMsg: Message = {
        id: 'msg_welcome_' + Date.now(),
        orderId: order.id,
        senderId: 'system',
        senderName: order.shopName,
        senderRole: 'seller',
        text: `Hello ${currentUser.name}! Direct chat for order #${order.id.slice(-6)} at ${order.shopName} is now active.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      history = saveMessage(welcomeMsg);
    }
    setMessages(history);
  }, [order, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (msgText?: string) => {
    const toSend = (msgText || text).trim();
    if (!toSend) return;

    const newMsg: Message = {
      id: 'msg_' + Date.now(),
      orderId: order.id,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      text: toSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = saveMessage(newMsg);
    setMessages(updated);
    setText('');
  };

  const sellerQuickReplies = [
    "Order confirmed! 🍳",
    "Preparing your items now 🛍️",
    "Out for delivery! 🛵",
    "Delivered! Enjoy your items 🎉",
  ];

  const buyerQuickReplies = [
    "When will my order arrive? 📍",
    "Please leave at front door 🚪",
    "Thank you so much! ❤️",
  ];

  const quickReplies = currentUser.role === 'seller' ? sellerQuickReplies : buyerQuickReplies;

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-3 md:p-6" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[480px] h-[85vh] max-h-[650px] flex flex-col overflow-hidden border border-slate-100" onClick={e => e.stopPropagation()}>
        {/* HEADER */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/90 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2 font-[var(--font-syne)]">
                Chat: {order.shopName}
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                  {order.status}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Order #{order.id.slice(-6)} • {order.items.length} items (${order.total.toFixed(2)})</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200/60 text-slate-400 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* CHAT MESSAGES THREAD */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
          {messages.map((m) => {
            const isMe = m.senderId === currentUser.id;
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-fade-in`}>
                <div className="flex items-center gap-1 mb-1 px-1">
                  <span className="text-[10px] font-semibold text-slate-400">{m.senderName} ({m.senderRole})</span>
                  <span className="text-[9px] text-slate-300">• {m.timestamp}</span>
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs font-medium shadow-sm leading-relaxed ${
                  isMe
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none'
                }`}>
                  {m.text}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* QUICK REPLIES CHIPS */}
        <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto shrink-0 scrollbar-none">
          {quickReplies.map((r, i) => (
            <button key={i} type="button" onClick={() => handleSend(r)}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 text-[11px] font-medium whitespace-nowrap transition border border-slate-200/60 shrink-0">
              {r}
            </button>
          ))}
        </div>

        {/* INPUT FORM */}
        <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={`Message ${currentUser.role === 'seller' ? 'customer' : 'shop owner'}...`}
            className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-blue-500"
          />
          <button type="submit" disabled={!text.trim()}
            className="p-2.5 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition shadow-md shrink-0">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
