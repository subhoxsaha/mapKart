'use client';
import { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, ShoppingCart, Store, Eye, EyeOff, MapPin, AlertCircle } from 'lucide-react';
import { User } from '../types';
import { loadUsers, saveUser, saveSession } from '../data';

interface Props {
  onClose: () => void;
  onLogin: (u: User) => void;
}

export default function AuthModal({ onClose, onLogin }: Props) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer' as 'customer' | 'seller',
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (tab === 'login') {
      const users = loadUsers();
      const u = users.find((u: User) => u.email === form.email && u.password === form.password);
      if (!u) {
        setError('Invalid email or password');
        return;
      }
      saveSession(u);
      onLogin(u);
    } else {
      if (!form.name.trim() || !form.email.trim() || !form.password) {
        setError('Please complete all required fields');
        return;
      }
      const users = loadUsers();
      if (users.find((u: User) => u.email === form.email)) {
        setError('An account with this email already exists');
        return;
      }
      const u: User = {
        id: 'u_' + Date.now(),
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      };
      saveUser(u);
      saveSession(u);
      onLogin(u);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-3 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-[430px] overflow-hidden border border-slate-200/80"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 pb-4 border-b border-slate-100 bg-slate-50/70 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold font-[var(--font-syne)] text-slate-900">
                {tab === 'login' ? 'Welcome Back' : 'Join mapKart'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {tab === 'login'
                  ? 'Sign in to access orders and saved stores'
                  : 'Create a customer or seller account'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200/70 text-slate-400 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Segmented Tab Switcher */}
          <div className="flex gap-1 bg-slate-100 rounded-2xl p-1">
            {(['login', 'register'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setError('');
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
                  tab === t ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {tab === 'register' && (
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="Full Name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="Email address"
                type="email"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                value={form.password}
                onChange={e => set('password', e.target.value)}
                placeholder="Password"
                type={showPass ? 'text' : 'password'}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
              />
              <button
                type="button"
                onClick={() => setShowPass(s => !s)}
                className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-600 transition"
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {tab === 'register' && (
              <div className="pt-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: 'customer' as const,
                      title: 'Customer',
                      desc: 'Discover & order',
                      Icon: ShoppingCart,
                    },
                    {
                      id: 'seller' as const,
                      title: 'Seller',
                      desc: 'List shops & sell',
                      Icon: Store,
                    },
                  ].map(({ id, title, desc, Icon }) => {
                    const active = form.role === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => set('role', id)}
                        className={`p-3 rounded-2xl text-left border transition flex items-start gap-2.5 ${
                          active
                            ? 'border-blue-500 bg-blue-50/80 text-blue-700 ring-2 ring-blue-500/15'
                            : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:bg-slate-100/80'
                        }`}
                      >
                        <div
                          className={`p-2 rounded-xl shrink-0 ${
                            active ? 'bg-blue-600 text-white' : 'bg-white text-slate-400 border border-slate-200'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold">{title}</p>
                          <p className="text-[10px] opacity-75">{desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200/80 rounded-xl px-3 py-2 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold transition shadow-lg shadow-blue-600/25 mt-1"
            >
              {tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
