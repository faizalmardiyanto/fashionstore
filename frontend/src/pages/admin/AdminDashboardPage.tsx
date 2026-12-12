import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingBag, Users, Package, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDate, formatIDR } from '../../lib/format';
import { Order } from '../../types';
import { OrderStatusBadge } from '../../components/StatusBadge';

interface DashboardData {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    lowStockCount: number;
  };
  recentOrders: Array<Order & { user: { name: string; email: string } }>;
  salesSeries: Array<{ date: string; revenue: number; orders: number }>;
}

export function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<DashboardData>('/admin/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="h-72 bg-muted rounded-2xl animate-pulse" />;
  }

  const maxRev = Math.max(1, ...data.salesSeries.map((d) => d.revenue));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Admin Dashboard</h1>
        <p className="text-sm text-zinc-500">Ringkasan performa toko FashionStore</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface p-5 rounded-2xl border border-zinc-200 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-zinc-500">Total Pendapatan</p>
            <p className="text-lg font-bold text-ink">{formatIDR(data.kpis.totalRevenue)}</p>
          </div>
        </div>
        <div className="bg-surface p-5 rounded-2xl border border-zinc-200 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-700">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-zinc-500">Total Pesanan</p>
            <p className="text-lg font-bold text-ink">{data.kpis.totalOrders}</p>
          </div>
        </div>
        <div className="bg-surface p-5 rounded-2xl border border-zinc-200 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-700">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-zinc-500">Total Pelanggan</p>
            <p className="text-lg font-bold text-ink">{data.kpis.totalCustomers}</p>
          </div>
        </div>
        <div className="bg-surface p-5 rounded-2xl border border-zinc-200 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-50 text-purple-700">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-zinc-500">Produk Aktif</p>
            <p className="text-lg font-bold text-ink">{data.kpis.totalProducts}</p>
          </div>
        </div>
      </div>

      {data.kpis.lowStockCount > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              Terdapat <strong>{data.kpis.lowStockCount} varian produk</strong> dengan stok
              menipis atau habis.
            </span>
          </div>
          <Link
            to="/admin/inventory"
            className="text-xs font-semibold text-amber-900 underline shrink-0"
          >
            Kelola Inventaris →
          </Link>
        </div>
      )}

      {/* Sales Statistics Chart */}
      <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4">
        <h2 className="font-semibold text-base text-ink">Statistik Penjualan Harian</h2>
        {data.salesSeries.length === 0 ? (
          <p className="text-sm text-zinc-500">Belum ada data penjualan.</p>
        ) : (
          <div className="flex items-end gap-3 h-44 pt-4">
            {data.salesSeries.map((pt) => {
              const pct = Math.max(8, Math.round((pt.revenue / maxRev) * 100));
              return (
                <div key={pt.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div
                    className="w-full max-w-[48px] bg-accent rounded-t-lg transition-all"
                    style={{ height: `${pct}%` }}
                    title={`${pt.date}: ${formatIDR(pt.revenue)} (${pt.orders} order)`}
                  />
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {pt.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base text-ink">Transaksi Terbaru</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-accent hover:underline">
            Lihat Semua Pesanan
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="py-2.5 pr-4">Order #</th>
                <th className="py-2.5 pr-4">Pelanggan</th>
                <th className="py-2.5 pr-4">Tanggal</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {data.recentOrders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-mono font-semibold text-xs">{o.orderNumber}</td>
                  <td className="py-3 pr-4">{o.user?.name || o.shippingRecipient}</td>
                  <td className="py-3 pr-4 text-xs text-zinc-500">{formatDate(o.createdAt)}</td>
                  <td className="py-3 pr-4 font-semibold">{formatIDR(o.totalAmount)}</td>
                  <td className="py-3">
                    <OrderStatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
