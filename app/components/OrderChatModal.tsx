'use client';
import { useState, useEffect, useRef } from 'react';
import { X, Send, MessageSquare, Sparkles } from 'lucide-react';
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
    'Order confirmed! 🍳',
    'Preparing your items now 🛍️',
    'Out for delivery! 🛵',
    'Delivered! Enjoy your items 🎉',
  ];

  const buyerQuickReplies = [
    'When will my order arrive? 📍',
    'Please leave at front door 🚪',
    'Thank you so much! ❤️',
  ];

  const quickReplies = currentUser.role === 'seller' ? sellerQuickReplies : buyerQuickReplies;

  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-fade-in p-3 md:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-[490px] h-[85vh] max-h-[660px] flex flex-col overflow-hidden border border-slate-200/80"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/80 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-slate-900 truncate font-[var(--font-syne)]">
                  {order.shopName}
                </h3>
                <span
                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                    order.status === 'delivered'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : order.status === 'confirmed'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Order #{order.id.slice(-6)} • {order.items.length} items (${order.total.toFixed(2)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200/70 text-slate-400 transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* CHAT MESSAGES THREAD */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60">
          {messages.map(m => {
            if (m.senderId === 'system') {
              return (
                <div key={m.id} className="flex justify-center my-2 animate-fade-in">
                  <div className="max-w-[88%] bg-white border border-slate-200/80 text-slate-600 rounded-2xl px-3.5 py-2 text-[11px] font-semibold text-center shadow-sm flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{m.text}</span>
                  </div>
                </div>
              );
            }
            const isMe = m.senderId === currentUser.id;
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-fade-in`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[10px] font-bold text-slate-500">{m.senderName}</span>
                  <span className="text-[9px] text-slate-400">• {m.timestamp}</span>
                </div>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs font-medium shadow-sm leading-relaxed ${
                    isMe
                      ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* QUICK REPLIES */}
        <div className="px-3.5 py-2.5 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto shrink-0 scrollbar-none">
          {quickReplies.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(r)}
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-slate-600 text-[11px] font-semibold whitespace-nowrap transition border border-slate-200/70 shrink-0"
            >
              {r}
            </button>
          ))}
        </div>

        {/* INPUT FORM */}
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0"
        >
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={`Message ${currentUser.role === 'seller' ? 'customer' : 'shop owner'}...`}
            className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="p-2.5 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition shadow-md shadow-blue-600/20 shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
