import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { Address, Cart, Order } from '../types';
import { formatIDR } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface ShippingMethod {
  code: 'REGULER' | 'EXPRESS' | 'SAMEDAY';
  name: string;
  estimatedDays: string;
  cost: number;
}

interface PaymentMethod {
  code: 'VIRTUAL_ACCOUNT' | 'QRIS_SANDBOX' | 'CREDIT_CARD_SANDBOX';
  label: string;
}

export function CheckoutPage() {
  const { refreshCartCount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [cart, setCart] = useState<Cart | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    recipientName: '',
    phone: '',
    streetAddress: '',
    city: '',
    province: '',
    postalCode: '',
  });
  const [shippingMethod, setShippingMethod] = useState<'REGULER' | 'EXPRESS' | 'SAMEDAY'>('REGULER');
  const [paymentMethod, setPaymentMethod] = useState<
    'VIRTUAL_ACCOUNT' | 'QRIS_SANDBOX' | 'CREDIT_CARD_SANDBOX'
  >('VIRTUAL_ACCOUNT');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest<Cart>('/cart'),
      apiRequest<Address[]>('/profile/addresses'),
      apiRequest<{ shippingMethods: ShippingMethod[]; paymentMethods: PaymentMethod[] }>(
        '/shipping-methods'
      ),
    ])
      .then(([cartRes, addrRes, shipRes]) => {
        if (cartRes.data.items.length === 0) {
          navigate('/cart');
          return;
        }
        setCart(cartRes.data);
        setAddresses(addrRes.data);
        const def = addrRes.data.find((a) => a.isDefault) ?? addrRes.data[0];
        if (def) {
          setSelectedAddressId(def.id);
        } else {
          setUseNewAddress(true);
        }
        setShippingMethods(shipRes.data.shippingMethods);
        setPaymentMethods(shipRes.data.paymentMethods);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const activeShipping = shippingMethods.find((m) => m.code === shippingMethod);
  const shippingCost = activeShipping?.cost ?? 15000;
  const grandTotal = (cart?.subtotal ?? 0) + shippingCost;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = useNewAddress
        ? {
            shippingAddress: newAddress,
            shippingMethod,
            paymentMethod,
          }
        : {
            addressId: selectedAddressId,
            shippingMethod,
            paymentMethod,
          };

      const res = await apiRequest<Order>('/checkout', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshCartCount();
      showToast('Pesanan berhasil dibuat! Silakan selesaikan pembayaran.');
      navigate(`/payment/${res.data.orderNumber}`);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !cart) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-64 bg-muted rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleCheckout}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8"
    >
      <div className="lg:col-span-2 space-y-6">
        <h1 className="font-display text-3xl font-bold text-ink">Checkout</h1>

        {/* 1. Alamat Pengiriman */}
        <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base text-ink">1. Alamat Pengiriman</h2>
            {addresses.length > 0 && (
              <button
                type="button"
                onClick={() => setUseNewAddress(!useNewAddress)}
                className="text-xs font-semibold text-accent hover:underline"
              >
                {useNewAddress ? 'Pilih Alamat Tersimpan' : '+ Pakai Alamat Baru'}
              </button>
            )}
          </div>

          {!useNewAddress && addresses.length > 0 ? (
            <div className="space-y-2.5">
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`block p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedAddressId === addr.id
                      ? 'border-ink bg-muted/50'
                      : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-ink">
                        {addr.label} — {addr.recipientName}{' '}
                        {addr.isDefault && (
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-ink text-white">
                            Utama
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5">{addr.phone}</p>
                      <p className="text-xs text-zinc-600 mt-0.5">
                        {addr.streetAddress}, {addr.city}, {addr.province} {addr.postalCode}
                      </p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <input
                required
                placeholder="Nama Penerima"
                value={newAddress.recipientName}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, recipientName: e.target.value })
                }
                className="px-3.5 py-2.5 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Nomor Telepon"
                value={newAddress.phone}
                onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Alamat Lengkap (Jalan, No. Rumah)"
                value={newAddress.streetAddress}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, streetAddress: e.target.value })
                }
                className="sm:col-span-2 px-3.5 py-2.5 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Kota / Kabupaten"
                value={newAddress.city}
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Provinsi"
                value={newAddress.province}
                onChange={(e) => setNewAddress({ ...newAddress, province: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="Kode Pos"
                value={newAddress.postalCode}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, postalCode: e.target.value })
                }
                className="px-3.5 py-2.5 rounded-lg border border-zinc-300"
              />
            </div>
          )}
        </div>

        {/* 2. Metode Pengiriman */}
        <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-3">
          <h2 className="font-semibold text-base text-ink">2. Metode Pengiriman</h2>
          <div className="space-y-2">
            {shippingMethods.map((m) => (
              <label
                key={m.code}
                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer ${
                  shippingMethod === m.code
                    ? 'border-ink bg-muted/50'
                    : 'border-zinc-200 hover:border-zinc-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === m.code}
                    onChange={() => setShippingMethod(m.code)}
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">{m.name}</p>
                    <p className="text-xs text-zinc-500">Estimasi {m.estimatedDays}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-ink">{formatIDR(m.cost)}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 3. Metode Pembayaran */}
        <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-3">
          <h2 className="font-semibold text-base text-ink">3. Metode Pembayaran (Sandbox)</h2>
          <div className="space-y-2">
            {paymentMethods.map((pm) => (
              <label
                key={pm.code}
                className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer ${
                  paymentMethod === pm.code
                    ? 'border-ink bg-muted/50'
                    : 'border-zinc-200 hover:border-zinc-400'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === pm.code}
                  onChange={() => setPaymentMethod(pm.code)}
                />
                <span className="text-sm font-medium text-ink">{pm.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Ringkasan Pesanan */}
      <div className="bg-surface p-6 rounded-2xl border border-zinc-200 h-fit space-y-4 sticky top-24">
        <h2 className="font-semibold text-base text-ink">Ringkasan Pesanan</h2>
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {cart.items.map((item) => (
            <div key={item.id} className="flex justify-between text-xs gap-3">
              <div>
                <p className="font-medium text-ink">{item.productName}</p>
                <p className="text-zinc-500">
                  {item.size} / {item.color} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-ink shrink-0">
                {formatIDR(item.lineTotal)}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t border-zinc-200 pt-3 space-y-2 text-sm">
          <div className="flex justify-between text-zinc-600">
            <span>Subtotal</span>
            <span>{formatIDR(cart.subtotal)}</span>
          </div>
          <div className="flex justify-between text-zinc-600">
            <span>Ongkos Kirim ({activeShipping?.name})</span>
            <span>{formatIDR(shippingCost)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-ink border-t border-zinc-200 pt-2">
            <span>Total Tagihan</span>
            <span>{formatIDR(grandTotal)}</span>
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting || cart.hasStockIssue}
          className="w-full py-3 rounded-lg bg-ink hover:bg-zinc-800 text-white text-sm font-semibold disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Membuat Pesanan...' : 'Konfirmasi & Bayar'}
        </button>
      </div>
    </form>
  );
}
