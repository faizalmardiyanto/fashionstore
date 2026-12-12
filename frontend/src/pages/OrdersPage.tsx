import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Package, Star, Truck, XCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Order, OrderStatus } from '../types';
import { formatDate, formatIDR } from '../lib/format';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Order[]>('/orders')
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        <div className="h-28 bg-muted rounded-xl animate-pulse" />
        <div className="h-28 bg-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold text-ink">Riwayat Pesanan</h1>

      {orders.length === 0 ? (
        <div className="bg-surface p-12 rounded-2xl border border-zinc-200 text-center space-y-3">
          <Package className="w-10 h-10 text-zinc-400 mx-auto" />
          <p className="font-semibold text-ink">Belum ada pesanan</p>
          <Link to="/products" className="inline-block px-5 py-2 rounded-lg bg-ink text-white text-sm">
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.orderNumber}`}
              className="block bg-surface p-5 rounded-xl border border-zinc-200 hover:border-accent transition-all"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-100">
                <div>
                  <span className="font-mono font-bold text-sm text-ink">
                    #{order.orderNumber}
                  </span>
                  <span className="text-xs text-zinc-500 ml-3">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {order.payment && <PaymentStatusBadge status={order.payment.status} />}
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>
              <div className="pt-3 flex items-center justify-between text-sm">
                <p className="text-zinc-600">
                  {order.items.length} item ({order.items[0]?.productNameSnapshot}
                  {order.items.length > 1 ? ` +${order.items.length - 1} lainnya` : ''})
                </p>
                <p className="font-bold text-ink">{formatIDR(order.totalAmount)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const TRACKING_STEPS: OrderStatus[] = [
  'PENDING_PAYMENT',
  'PAID',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
];

export function OrderDetailPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const [reviewItemId, setReviewItemId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const loadOrder = () => {
    if (!orderNumber) return;
    apiRequest<Order>(`/orders/${orderNumber}`)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
  }, [orderNumber]);

  const handleCancel = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const res = await apiRequest<Order>(`/orders/${order.orderNumber}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Dibatalkan oleh pelanggan' }),
      });
      setOrder(res.data);
      showToast('Pesanan berhasil dibatalkan & stok dikembalikan');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewItemId) return;
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({ orderItemId: reviewItemId, rating, comment }),
      });
      showToast('Ulasan berhasil dikirim!');
      setReviewItemId(null);
      setComment('');
      loadOrder();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-12 h-64 bg-muted rounded-2xl animate-pulse" />;
  }

  if (!order) {
    return <div className="max-w-4xl mx-auto px-4 py-12 text-center">Pesanan tidak ditemukan</div>;
  }

  const canCancel = order.status === 'PENDING_PAYMENT' || order.status === 'PAID';
  const currentStepIdx = TRACKING_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-zinc-500">Detail Pesanan</p>
          <h1 className="font-display text-2xl font-bold text-ink font-mono">
            #{order.orderNumber}
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">{formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          {order.payment && <PaymentStatusBadge status={order.payment.status} />}
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {/* Tracking Timeline */}
      {order.status !== 'CANCELLED' ? (
        <div className="bg-surface p-6 rounded-2xl border border-zinc-200">
          <h2 className="font-semibold text-sm text-ink mb-4 flex items-center gap-2">
            <Truck className="w-4 h-4 text-accent" /> Status & Pelacakan Pengiriman
          </h2>
          <div className="grid grid-cols-5 gap-2 text-center text-xs">
            {TRACKING_STEPS.map((st, idx) => {
              const reached = idx <= currentStepIdx;
              return (
                <div key={st} className="space-y-1.5">
                  <div
                    className={`h-2 rounded-full ${
                      reached ? 'bg-accent' : 'bg-zinc-200'
                    }`}
                  />
                  <p className={reached ? 'font-semibold text-ink' : 'text-zinc-400'}>
                    {st === 'PENDING_PAYMENT'
                      ? 'Menunggu Bayar'
                      : st === 'PAID'
                      ? 'Dibayar'
                      : st === 'PROCESSING'
                      ? 'Diproses'
                      : st === 'SHIPPED'
                      ? 'Dikirim'
                      : 'Selesai'}
                  </p>
                </div>
              );
            })}
          </div>
          {order.trackingNumber && (
            <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
              Kurir: <strong>{order.courierName}</strong> • No. Resi:{' '}
              <strong className="font-mono">{order.trackingNumber}</strong>
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          Pesanan Dibatalkan: {order.cancellationReason || '-'}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        {order.status === 'PENDING_PAYMENT' && (
          <Link
            to={`/payment/${order.orderNumber}`}
            className="px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-semibold"
          >
            Bayar Sekarang (Sandbox)
          </Link>
        )}
        {canCancel && (
          <button
            disabled={cancelling}
            onClick={handleCancel}
            className="px-4 py-2.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <XCircle className="w-4 h-4" /> {cancelling ? 'Membatalkan...' : 'Batalkan Pesanan'}
          </button>
        )}
      </div>

      {/* Items */}
      <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4">
        <h2 className="font-semibold text-base text-ink">Item Pesanan</h2>
        <div className="divide-y divide-zinc-100">
          {order.items.map((item) => (
            <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm text-ink">{item.productNameSnapshot}</p>
                <p className="text-xs text-zinc-500">
                  SKU: {item.skuSnapshot} • {item.sizeSnapshot} / {item.colorSnapshot} •{' '}
                  {item.quantity} × {formatIDR(item.unitPrice)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-sm text-ink">{formatIDR(item.lineTotal)}</span>
                {order.status === 'DELIVERED' && !item.review && (
                  <button
                    onClick={() => setReviewItemId(item.id)}
                    className="px-3 py-1.5 rounded-lg bg-ink text-white text-xs font-semibold"
                  >
                    Tulis Ulasan
                  </button>
                )}
                {item.review && (
                  <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> Diulas (
                    {item.review.rating}/5)
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Shipping & Cost Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-2 text-sm">
          <h3 className="font-semibold text-ink">Informasi Pengiriman</h3>
          <p className="font-medium text-ink">{order.shippingRecipient}</p>
          <p className="text-zinc-600">{order.shippingPhone}</p>
          <p className="text-zinc-600">{order.shippingAddressSnapshot}</p>
          <p className="text-xs text-zinc-500 pt-1">Metode: {order.shippingMethod}</p>
        </div>

        <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-2 text-sm">
          <h3 className="font-semibold text-ink">Rincian Pembayaran</h3>
          <div className="flex justify-between text-zinc-600">
            <span>Subtotal</span>
            <span>{formatIDR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-zinc-600">
            <span>Ongkos Kirim</span>
            <span>{formatIDR(order.shippingCost)}</span>
          </div>
          <div className="flex justify-between font-bold text-base text-ink border-t border-zinc-200 pt-2">
            <span>Total</span>
            <span>{formatIDR(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {reviewItemId && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-surface rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl"
          >
            <h3 className="font-display text-xl font-bold text-ink">Beri Rating & Ulasan</h3>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className={`p-2 rounded-lg border ${
                      rating >= n ? 'border-amber-400 bg-amber-50' : 'border-zinc-200'
                    }`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        rating >= n ? 'fill-amber-400 text-amber-400' : 'text-zinc-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Ulasan Anda</label>
              <textarea
                required
                minLength={5}
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ceritakan kualitas bahan, ukuran, dan kenyamanan produk..."
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewItemId(null)}
                className="px-4 py-2 rounded-lg border border-zinc-300 text-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-ink text-white text-sm font-semibold"
              >
                Kirim Ulasan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
