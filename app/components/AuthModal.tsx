'use client';
import { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, ShoppingCart, Store } from 'lucide-react';
import { User } from '../types';
import { loadUsers, saveUser, saveSession } from '../data';

interface Props { onClose: () => void; onLogin: (u: User) => void; }

export default function AuthModal({ onClose, onLogin }: Props) {
  const [tab, setTab] = useState<'login'|'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' as 'customer'|'seller' });
  const [error, setError] = useState('');
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (tab === 'login') {
      const users = loadUsers();
      const u = users.find((u: User) => u.email === form.email && u.password === form.password);
      if (!u) { setError('Invalid credentials'); return; }
      saveSession(u); onLogin(u);
    } else {
      if (!form.name || !form.email || !form.password) { setError('All fields required'); return; }
      const users = loadUsers();
      if (users.find((u: User) => u.email === form.email)) { setError('Email already exists'); return; }
      const u: User = { id: 'u_' + Date.now(), name: form.name, email: form.email, password: form.password, role: form.role };
      saveUser(u); saveSession(u); onLogin(u);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-[90vw] max-w-[420px] p-6 animate-fade-in" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold font-[var(--font-syne)]">
            {tab === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex gap-1 bg-slate-100 rounded-xl p-1 mb-5">
          {(['login','register'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${tab === t ? 'bg-white shadow text-slate-800' : 'text-slate-400'}`}>
              {t === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === 'register' && (
            <div className="relative">
              <UserIcon className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Full Name"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-blue-400" />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input value={form.email} onChange={e => set('email', e.target.value)} placeholder="Email" type="email"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-blue-400" />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input value={form.password} onChange={e => set('password', e.target.value)} placeholder="Password" type="password"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-blue-400" />
          </div>
          {tab === 'register' && (
            <div className="flex gap-2">
              {(['customer','seller'] as const).map(r => (
                <button key={r} type="button" onClick={() => set('role', r)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition ${form.role === r ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-200 text-slate-400'}`}>
                  {r === 'customer' ? (
                    <span className="flex items-center justify-center gap-1.5"><ShoppingCart className="w-4 h-4" /> Customer</span>
                  ) : (
                    <span className="flex items-center justify-center gap-1.5"><Store className="w-4 h-4" /> Seller</span>
                  )}
                </button>
              ))}
            </div>
          )}
          {error && <p className="text-red-500 text-xs font-medium">{error}</p>}
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition">
            {tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
