import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Search } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Order, OrderStatus } from '../../types';
import { formatDate, formatIDR } from '../../lib/format';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>('PROCESSING');
  const [courierName, setCourierName] = useState('JNE Express');
  const [trackingNumber, setTrackingNumber] = useState('');

  const loadOrders = async () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (search) params.set('search', search);
    const res = await apiRequest<Order[]>(`/admin/orders?${params.toString()}`);
    setOrders(res.data);
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleVerifyPayment = async (orderId: string) => {
    try {
      const res = await apiRequest<Order>(`/admin/orders/${orderId}/verify-payment`, {
        method: 'POST',
      });
      setSelected(res.data);
      showToast('Pembayaran diverifikasi');
      loadOrders();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await apiRequest<Order>(`/admin/orders/${selected.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          ...(nextStatus === 'SHIPPED' ? { courierName, trackingNumber } : {}),
        }),
      });
      setSelected(res.data);
      showToast('Status pesanan diperbarui');
      loadOrders();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Manajemen Pesanan</h1>
          <p className="text-sm text-zinc-500">Verifikasi pembayaran, kelola status & resi pengiriman</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOrders();
            }}
            className="relative"
          >
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              placeholder="Cari kode order / nama..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-2 text-xs rounded-lg border border-zinc-200 bg-surface"
            />
          </form>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-zinc-200 bg-surface"
          >
            <option value="">Semua Status</option>
            <option value="PENDING_PAYMENT">Menunggu Pembayaran</option>
            <option value="PAID">Dibayar</option>
            <option value="PROCESSING">Diproses</option>
            <option value="SHIPPED">Dikirim</option>
            <option value="DELIVERED">Selesai</option>
            <option value="CANCELLED">Dibatalkan</option>
          </select>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-zinc-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/60 text-xs text-zinc-600 border-b border-zinc-200">
            <tr>
              <th className="p-4">Order #</th>
              <th className="p-4">Pelanggan</th>
              <th className="p-4">Total</th>
              <th className="p-4">Pembayaran</th>
              <th className="p-4">Status Order</th>
              <th className="p-4">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-4">
                  <p className="font-mono font-semibold text-xs">{o.orderNumber}</p>
                  <p className="text-[11px] text-zinc-400">{formatDate(o.createdAt)}</p>
                </td>
                <td className="p-4">
                  <p className="font-medium text-ink">{o.shippingRecipient}</p>
                  <p className="text-xs text-zinc-500">{o.user?.email}</p>
                </td>
                <td className="p-4 font-semibold">{formatIDR(o.totalAmount)}</td>
                <td className="p-4">
                  {o.payment && <PaymentStatusBadge status={o.payment.status} />}
                </td>
                <td className="p-4">
                  <OrderStatusBadge status={o.status} />
                </td>
                <td className="p-4">
                  <button
                    onClick={() => {
                      setSelected(o);
                      setNextStatus(
                        o.status === 'PAID'
                          ? 'PROCESSING'
                          : o.status === 'PROCESSING'
                          ? 'SHIPPED'
                          : o.status === 'SHIPPED'
                          ? 'DELIVERED'
                          : 'PAID'
                      );
                    }}
                    className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-muted text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Kelola
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto space-y-5 shadow-xl text-sm">
            <div className="flex justify-between items-start border-b border-zinc-200 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold font-mono">
                  #{selected.orderNumber}
                </h3>
                <p className="text-xs text-zinc-500">{formatDate(selected.createdAt)}</p>
              </div>
              <div className="flex gap-2">
                {selected.payment && <PaymentStatusBadge status={selected.payment.status} />}
                <OrderStatusBadge status={selected.status} />
              </div>
            </div>

            <div className="text-xs space-y-1 bg-muted p-3.5 rounded-xl">
              <p className="font-semibold text-ink">
                Penerima: {selected.shippingRecipient} ({selected.shippingPhone})
              </p>
              <p className="text-zinc-600">{selected.shippingAddressSnapshot}</p>
              <p className="text-zinc-500">Kurir Pilihan: {selected.shippingMethod}</p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-xs uppercase text-zinc-500">Item</p>
              {selected.items.map((it) => (
                <div key={it.id} className="flex justify-between text-xs border-b border-zinc-100 pb-2">
                  <span>
                    {it.productNameSnapshot} ({it.sizeSnapshot}/{it.colorSnapshot}) × {it.quantity}
                  </span>
                  <span className="font-semibold">{formatIDR(it.lineTotal)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold pt-1">
                <span>Total</span>
                <span>{formatIDR(selected.totalAmount)}</span>
              </div>
            </div>

            {selected.payment?.status === 'PENDING' && selected.status !== 'CANCELLED' && (
              <button
                onClick={() => handleVerifyPayment(selected.id)}
                className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Verifikasi Pembayaran (Tandai PAID)
              </button>
            )}

            {selected.status !== 'DELIVERED' && selected.status !== 'CANCELLED' && (
              <form
                onSubmit={handleUpdateStatus}
                className="border-t border-zinc-200 pt-4 space-y-3"
              >
                <p className="font-semibold text-xs">Perbarui Status Pesanan</p>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
                >
                  <option value="PAID">PAID</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="SHIPPED">SHIPPED (Kirim)</option>
                  <option value="DELIVERED">DELIVERED (Selesai)</option>
                  <option value="CANCELLED">CANCELLED (Batalkan)</option>
                </select>
                {nextStatus === 'SHIPPED' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Nama Kurir (mis. JNE)"
                      value={courierName}
                      onChange={(e) => setCourierName(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-zinc-300 text-xs"
                    />
                    <input
                      required
                      placeholder="Nomor Resi"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-zinc-300 text-xs"
                    />
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="px-4 py-2 rounded-lg border border-zinc-300 text-xs"
                  >
                    Tutup
                  </button>
                  <button className="px-4 py-2 rounded-lg bg-ink text-white text-xs font-semibold">
                    Update Status
                  </button>
                </div>
              </form>
            )}

            {(selected.status === 'DELIVERED' || selected.status === 'CANCELLED') && (
              <div className="flex justify-end">
                <button
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-lg border border-zinc-300 text-xs"
                >
                  Tutup
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
