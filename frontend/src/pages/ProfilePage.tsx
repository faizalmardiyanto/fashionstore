import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Address } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../lib/format';

interface MyReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  product: { name: string; slug: string };
  orderItem: { sizeSnapshot: string; colorSnapshot: string; order: { orderNumber: string } };
}

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [reviews, setReviews] = useState<MyReview[]>([]);
  const [addrForm, setAddrForm] = useState({
    label: 'Rumah',
    recipientName: '',
    phone: '',
    streetAddress: '',
    city: '',
    province: '',
    postalCode: '',
    isDefault: false,
  });

  const loadCustomerExtras = () => {
    if (user?.role !== 'CUSTOMER') return;
    apiRequest<Address[]>('/profile/addresses').then((res) => setAddresses(res.data));
    apiRequest<MyReview[]>('/reviews/me').then((res) => setReviews(res.data));
  };

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      loadCustomerExtras();
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone }),
      });
      await refreshUser();
      showToast('Profil diperbarui');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/profile/password', {
        method: 'PATCH',
        body: JSON.stringify(pwForm),
      });
      setPwForm({ currentPassword: '', newPassword: '' });
      showToast('Kata sandi berhasil diubah');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/profile/addresses', {
        method: 'POST',
        body: JSON.stringify(addrForm),
      });
      setAddrForm({
        label: 'Rumah',
        recipientName: '',
        phone: '',
        streetAddress: '',
        city: '',
        province: '',
        postalCode: '',
        isDefault: false,
      });
      loadCustomerExtras();
      showToast('Alamat ditambahkan');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleSetDefault = async (id: string) => {
    await apiRequest(`/profile/addresses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isDefault: true }),
    });
    loadCustomerExtras();
    showToast('Alamat utama diperbarui');
  };

  const handleDeleteAddress = async (id: string) => {
    await apiRequest(`/profile/addresses/${id}`, { method: 'DELETE' });
    loadCustomerExtras();
    showToast('Alamat dihapus');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-ink">Profil Saya</h1>
        {user?.role === 'CUSTOMER' && (
          <Link to="/orders" className="text-sm font-semibold text-accent hover:underline">
            Lihat Riwayat Pesanan →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4"
        >
          <h2 className="font-semibold text-base text-ink">Informasi Pribadi</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-200 bg-muted text-sm text-zinc-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Lengkap</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Nomor Telepon</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
          <button className="px-5 py-2 rounded-lg bg-ink text-white text-sm font-semibold">
            Simpan Perubahan
          </button>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4"
        >
          <h2 className="font-semibold text-base text-ink">Ubah Kata Sandi</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Kata Sandi Saat Ini</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Kata Sandi Baru</label>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
          <button className="px-5 py-2 rounded-lg bg-ink text-white text-sm font-semibold">
            Perbarui Kata Sandi
          </button>
        </form>
      </div>

      {user?.role === 'CUSTOMER' && (
        <>
          <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-6">
            <h2 className="font-semibold text-base text-ink flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent" /> Buku Alamat Pengiriman
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-xl border border-zinc-200 flex flex-col justify-between gap-3"
                >
                  <div className="text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink">
                        {addr.label} — {addr.recipientName}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-ink text-white">
                          Utama
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">{addr.phone}</p>
                    <p className="text-xs text-zinc-600 mt-1">
                      {addr.streetAddress}, {addr.city}, {addr.province} {addr.postalCode}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    {!addr.isDefault && (
                      <button
                        onClick={() => handleSetDefault(addr.id)}
                        className="text-accent font-semibold hover:underline"
                      >
                        Jadikan Utama
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-red-600 inline-flex items-center gap-1 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="border-t border-zinc-200 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm"
            >
              <input
                required
                placeholder="Label (Rumah/Kantor)"
                value={addrForm.label}
                onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Nama Penerima"
                value={addrForm.recipientName}
                onChange={(e) => setAddrForm({ ...addrForm, recipientName: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Telepon"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Alamat Jalan"
                value={addrForm.streetAddress}
                onChange={(e) => setAddrForm({ ...addrForm, streetAddress: e.target.value })}
                className="sm:col-span-3 px-3 py-2 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Kota"
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Provinsi"
                value={addrForm.province}
                onChange={(e) => setAddrForm({ ...addrForm, province: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Kode Pos"
                value={addrForm.postalCode}
                onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <div className="sm:col-span-3 flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs text-zinc-700">
                  <input
                    type="checkbox"
                    checked={addrForm.isDefault}
                    onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                  />
                  Jadikan alamat utama
                </label>
                <button className="px-5 py-2 rounded-lg bg-ink text-white text-xs font-semibold">
                  + Tambah Alamat
                </button>
              </div>
            </form>
          </div>

          <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4">
            <h2 className="font-semibold text-base text-ink">Riwayat Ulasan Saya</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-zinc-500">Anda belum mengirim ulasan.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl border border-zinc-200 space-y-1">
                    <div className="flex justify-between text-xs text-zinc-500">
                      <Link
                        to={`/products/${r.product.slug}`}
                        className="font-semibold text-sm text-ink hover:text-accent"
                      >
                        {r.product.name} ({r.orderItem.sizeSnapshot}/{r.orderItem.colorSnapshot})
                      </Link>
                      <span>{formatDate(r.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: r.rating }, (_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-zinc-600">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
