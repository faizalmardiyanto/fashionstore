import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`Selamat datang kembali, ${user.name}`);
      navigate(user.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-zinc-200 p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-ink">Masuk ke FashionStore</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Akses keranjang, lacak pesanan, atau kelola toko Anda.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-zinc-700">Kata Sandi</label>
              <Link to="/forgot-password" className="text-xs text-accent hover:underline">
                Lupa kata sandi?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-ink text-white text-sm font-semibold hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 p-3.5 rounded-xl bg-muted text-xs space-y-2">
          <p className="font-semibold text-zinc-700">Akun Demo Cepat (Sandbox):</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('rania@fashionstore.id');
                setPassword('Customer123!');
              }}
              className="flex-1 py-1.5 px-2 rounded-lg bg-white border border-zinc-200 hover:border-accent text-ink font-medium"
            >
              Isi Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@fashionstore.id');
                setPassword('Admin123!');
              }}
              className="flex-1 py-1.5 px-2 rounded-lg bg-white border border-zinc-200 hover:border-accent text-ink font-medium"
            >
              Isi Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-zinc-600">
          Belum punya akun?{' '}
          <Link to="/register" className="text-accent font-semibold hover:underline">
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(form);
      showToast('Akun berhasil dibuat!');
      navigate('/');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-zinc-200 p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-ink">Buat Akun Baru</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Nikmati kemudahan belanja dan pelacakan pesanan FashionStore.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Rania Putri"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="nama@email.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Nomor Telepon</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0812xxxxxxxx"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Kata Sandi (min. 8 karakter, huruf & angka)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimal 8 karakter"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-ink text-white text-sm font-semibold hover:bg-zinc-800 disabled:opacity-50"
          >
            {submitting ? 'Mendaftar...' : 'Daftar Akun'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-accent font-semibold hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [previewToken, setPreviewToken] = useState<string | null>(null);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ sent: boolean; resetTokenPreview?: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );
      showToast(res.message);
      if (res.data.resetTokenPreview) {
        setPreviewToken(res.data.resetTokenPreview);
        setToken(res.data.resetTokenPreview);
      }
      setStep('reset');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      showToast(res.message);
      navigate('/login');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-zinc-200 p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-ink">Pemulihan Kata Sandi</h1>
        {step === 'request' ? (
          <form onSubmit={handleRequest} className="mt-6 space-y-4">
            <p className="text-sm text-zinc-500">
              Masukkan email terdaftar Anda untuk membuat token reset kata sandi.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm"
            />
            <button className="w-full py-2.5 rounded-lg bg-ink text-white text-sm font-semibold">
              Kirim Permintaan Reset
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            {previewToken && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                Mode Sandbox Dev — Token Reset Anda: <code className="font-bold">{previewToken}</code>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold mb-1">Token Reset</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Kata Sandi Baru</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 karakter, huruf & angka"
                className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <button className="w-full py-2.5 rounded-lg bg-ink text-white text-sm font-semibold">
              Perbarui Kata Sandi
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
