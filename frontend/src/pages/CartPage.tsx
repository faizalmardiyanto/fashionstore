import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, AlertTriangle, ArrowRight } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Cart } from '../types';
import { formatIDR } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function CartPage() {
  const { refreshCartCount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadCart = async () => {
    try {
      const res = await apiRequest<Cart>('/cart');
      setCart(res.data);
      await refreshCartCount();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQty = async (itemId: string, quantity: number) => {
    setBusyId(itemId);
    try {
      const res = await apiRequest<Cart>(`/cart/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      });
      setCart(res.data);
      await refreshCartCount();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const removeItem = async (itemId: string) => {
    setBusyId(itemId);
    try {
      const res = await apiRequest<Cart>(`/cart/items/${itemId}`, {
        method: 'DELETE',
      });
      setCart(res.data);
      await refreshCartCount();
      showToast('Item dihapus dari keranjang');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        <div className="h-24 bg-muted rounded-xl animate-pulse" />
        <div className="h-24 bg-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-ink">Keranjang Anda Kosong</h1>
        <p className="text-sm text-zinc-500">
          Temukan pakaian, sepatu, tas, dan aksesoris favorit Anda di katalog kami.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-ink text-white text-sm font-semibold"
        >
          Jelajahi Katalog <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-ink mb-8">Keranjang Belanja</h1>

      {cart.hasStockIssue && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-sm text-red-700">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Periksa kembali stok item di keranjang Anda</p>
            <p className="text-xs mt-0.5">
              Beberapa item melebihi stok terbaru atau sudah habis. Sesuaikan kuantitas sebelum melanjutkan ke checkout.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="bg-surface p-4 rounded-xl border border-zinc-200 flex gap-4 items-center"
            >
              <Link
                to={`/products/${item.productSlug}`}
                className="w-20 h-24 rounded-lg bg-muted overflow-hidden shrink-0"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.productSlug}`}
                  className="font-semibold text-sm text-ink hover:text-accent truncate block"
                >
                  {item.productName}
                </Link>
                <div className="flex items-center gap-2 text-xs text-zinc-500 mt-1">
                  <span>Ukuran: {item.size}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-zinc-300"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    {item.color}
                  </span>
                </div>
                <p className="text-sm font-bold text-ink mt-1.5">{formatIDR(item.unitPrice)}</p>
                {!item.isAvailable && (
                  <p className="text-xs text-red-600 font-medium mt-1">
                    Stok tersedia saat ini: {item.availableStock} unit
                  </p>
                )}
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center border border-zinc-200 rounded-lg">
                  <button
                    disabled={busyId === item.id || item.quantity <= 1}
                    onClick={() => updateQty(item.id, item.quantity - 1)}
                    className="p-1.5 text-zinc-600 hover:text-ink disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                  <button
                    disabled={busyId === item.id || item.quantity >= item.availableStock}
                    onClick={() => updateQty(item.id, item.quantity + 1)}
                    className="p-1.5 text-zinc-600 hover:text-ink disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-sm font-bold text-ink">{formatIDR(item.lineTotal)}</p>
                <button
                  disabled={busyId === item.id}
                  onClick={() => removeItem(item.id)}
                  className="text-xs text-zinc-400 hover:text-red-600 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-surface p-6 rounded-2xl border border-zinc-200 h-fit space-y-4">
          <h2 className="font-semibold text-base text-ink">Ringkasan Belanja</h2>
          <div className="flex justify-between text-sm text-zinc-600">
            <span>Total Item</span>
            <span>{cart.totalItems} pcs</span>
          </div>
          <div className="flex justify-between text-base font-bold text-ink border-t border-zinc-200 pt-3">
            <span>Subtotal</span>
            <span>{formatIDR(cart.subtotal)}</span>
          </div>
          <p className="text-xs text-zinc-500">
            Ongkos kirim akan dihitung pada langkah checkout.
          </p>
          <button
            disabled={cart.hasStockIssue}
            onClick={() => navigate('/checkout')}
            className="w-full py-3 rounded-lg bg-ink hover:bg-zinc-800 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Lanjut ke Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
