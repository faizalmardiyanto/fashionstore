import React, { useEffect, useState } from 'react';
import { Download, Eye, Star } from 'lucide-react';
import { apiRequest, getToken } from '../../lib/api';
import { Address, Order } from '../../types';
import { formatDate, formatIDR } from '../../lib/format';
import { OrderStatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  isActive: boolean;
  createdAt: string;
  _count: { orders: number };
}

interface AdminCustomerDetail extends AdminCustomerRow {
  addresses: Address[];
  orders: Order[];
}

export function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [detail, setDetail] = useState<AdminCustomerDetail | null>(null);

  const load = () => {
    apiRequest<AdminCustomerRow[]>('/admin/customers').then((res) =>
      setCustomers(res.data)
    );
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (c: AdminCustomerRow) => {
    try {
      await apiRequest(`/admin/customers/${c.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      showToast(`Akun ${c.name} ${!c.isActive ? 'diaktifkan' : 'dinonaktifkan'}`);
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const openDetail = async (id: string) => {
    const res = await apiRequest<AdminCustomerDetail>(`/admin/customers/${id}`);
    setDetail(res.data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Manajemen Pelanggan</h1>
        <p className="text-sm text-zinc-500">Lihat data pelanggan, riwayat pesanan & kelola akses akun</p>
      </div>

      <div className="bg-surface rounded-2xl border border-zinc-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/60 text-xs text-zinc-600 border-b border-zinc-200">
            <tr>
              <th className="p-4">Nama</th>
              <th className="p-4">Email & Telepon</th>
              <th className="p-4">Total Pesanan</th>
              <th className="p-4">Status</th>
              <th className="p-4">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="p-4 font-semibold text-ink">{c.name}</td>
                <td className="p-4">
                  <p className="text-xs text-ink">{c.email}</p>
                  <p className="text-xs text-zinc-500">{c.phone || '-'}</p>
                </td>
                <td className="p-4 font-semibold">{c._count.orders}</td>
                <td className="p-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {c.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="p-4 flex gap-2">
                  <button
                    onClick={() => openDetail(c.id)}
                    className="px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Detail
                  </button>
                  <button
                    onClick={() => toggleStatus(c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      c.isActive
                        ? 'border-red-200 text-red-600 hover:bg-red-50'
                        : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {c.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto space-y-4 text-sm">
            <h3 className="font-display text-lg font-bold">{detail.name}</h3>
            <p className="text-xs text-zinc-500">
              {detail.email} • Terdaftar {formatDate(detail.createdAt)}
            </p>
            <div>
              <h4 className="font-semibold text-xs uppercase text-zinc-500 mb-2">
                Riwayat Pesanan ({detail.orders.length})
              </h4>
              <div className="space-y-2">
                {detail.orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-3 rounded-xl border border-zinc-200 flex justify-between items-center text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold">{o.orderNumber}</span>
                      <p className="text-zinc-500">{formatIDR(o.totalAmount)}</p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => setDetail(null)}
              className="w-full py-2 rounded-lg border border-zinc-300 text-xs font-semibold"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface AdminReviewRow {
  id: string;
  rating: number;
  comment: string;
  status: 'PUBLISHED' | 'HIDDEN';
  createdAt: string;
  user: { name: string; email: string };
  product: { name: string };
}

export function AdminReviewsPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);

  const load = () => {
    apiRequest<AdminReviewRow[]>('/admin/reviews').then((res) => setReviews(res.data));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleModeration = async (r: AdminReviewRow) => {
    const nextStatus = r.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED';
    await apiRequest(`/admin/reviews/${r.id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    showToast(`Ulasan diubah menjadi ${nextStatus}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Moderasi Ulasan</h1>
        <p className="text-sm text-zinc-500">Tampilkan atau sembunyikan ulasan pelanggan pada halaman produk</p>
      </div>

      <div className="space-y-3">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="bg-surface p-5 rounded-2xl border border-zinc-200 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <strong className="text-ink text-sm">{r.product.name}</strong>
                <span>•</span>
                <span>oleh {r.user.name}</span>
                <span>•</span>
                <span>{formatDate(r.createdAt)}</span>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: r.rating }, (_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-zinc-700">{r.comment}</p>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  r.status === 'PUBLISHED'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-zinc-200 text-zinc-700'
                }`}
              >
                {r.status}
              </span>
              <button
                onClick={() => toggleModeration(r)}
                className="px-3.5 py-1.5 rounded-lg border border-zinc-300 hover:bg-muted text-xs font-semibold"
              >
                {r.status === 'PUBLISHED' ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ReportData {
  summary: {
    totalOrders: number;
    paidOrdersCount: number;
    totalRevenue: number;
    averageOrderValue: number;
  };
  statusBreakdown: Record<string, number>;
  topProducts: Array<{
    productId: string;
    productName: string;
    unitsSold: number;
    revenue: number;
  }>;
}

export function AdminReportsPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState<ReportData | null>(null);

  const loadReport = () => {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    apiRequest<ReportData>(`/admin/reports/sales?${params.toString()}`).then((res) =>
      setReport(res.data)
    );
  };

  useEffect(() => {
    loadReport();
  }, []);

  const handleExportCsv = async () => {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    const res = await fetch(`/api/v1/admin/reports/export?${params.toString()}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fashionstore-sales-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Laporan Penjualan & Produk</h1>
          <p className="text-sm text-zinc-500">Analisis performa bisnis dan ekspor CSV</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-zinc-200 bg-surface text-xs"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-zinc-200 bg-surface text-xs"
          />
          <button
            onClick={loadReport}
            className="px-4 py-2 rounded-lg bg-ink text-white text-xs font-semibold"
          >
            Terapkan
          </button>
          <button
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {report && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-surface p-5 rounded-2xl border border-zinc-200">
              <p className="text-xs text-zinc-500">Total Pendapatan Valid</p>
              <p className="text-lg font-bold text-ink mt-1">
                {formatIDR(report.summary.totalRevenue)}
              </p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-zinc-200">
              <p className="text-xs text-zinc-500">Pesanan Terbayar</p>
              <p className="text-lg font-bold text-ink mt-1">
                {report.summary.paidOrdersCount}
              </p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-zinc-200">
              <p className="text-xs text-zinc-500">Total Semua Pesanan</p>
              <p className="text-lg font-bold text-ink mt-1">{report.summary.totalOrders}</p>
            </div>
            <div className="bg-surface p-5 rounded-2xl border border-zinc-200">
              <p className="text-xs text-zinc-500">Rata-rata Nilai Order</p>
              <p className="text-lg font-bold text-ink mt-1">
                {formatIDR(report.summary.averageOrderValue)}
              </p>
            </div>
          </div>

          <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4">
            <h2 className="font-semibold text-base text-ink">Performa Produk Terlaris</h2>
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="py-2 pr-4">Produk</th>
                  <th className="py-2 pr-4">Unit Terjual</th>
                  <th className="py-2">Total Pendapatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {report.topProducts.map((tp) => (
                  <tr key={tp.productId}>
                    <td className="py-3 pr-4 font-semibold text-ink">{tp.productName}</td>
                    <td className="py-3 pr-4">{tp.unitsSold} pcs</td>
                    <td className="py-3 font-semibold">{formatIDR(tp.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
