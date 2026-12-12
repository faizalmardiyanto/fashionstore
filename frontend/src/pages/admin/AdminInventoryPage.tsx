import React, { useEffect, useState } from 'react';
import { AlertTriangle, Sliders } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

interface InventoryRow {
  id: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  isLowStock: boolean;
  product: { id: string; name: string };
  size: { name: string };
  color: { name: string };
}

interface StockHistoryRow {
  id: string;
  mutationType: string;
  quantityChange: number;
  stockBefore: number;
  stockAfter: number;
  reason: string;
  createdAt: string;
  variant: {
    sku: string;
    product: { name: string };
    size: { name: string };
    color: { name: string };
  };
  changedByUser?: { name: string } | null;
}

export function AdminInventoryPage() {
  const { showToast } = useToast();
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [history, setHistory] = useState<StockHistoryRow[]>([]);
  const [lowOnly, setLowOnly] = useState(false);
  const [selected, setSelected] = useState<InventoryRow | null>(null);
  const [quantityChange, setQuantityChange] = useState('10');
  const [reason, setReason] = useState('');

  const loadData = async () => {
    const [invRes, histRes] = await Promise.all([
      apiRequest<InventoryRow[]>(`/admin/inventory?lowStockOnly=${lowOnly}`),
      apiRequest<StockHistoryRow[]>('/admin/inventory/history'),
    ]);
    setInventory(invRes.data);
    setHistory(histRes.data);
  };

  useEffect(() => {
    loadData();
  }, [lowOnly]);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await apiRequest(`/admin/inventory/${selected.id}/adjust`, {
        method: 'POST',
        body: JSON.stringify({
          quantityChange: Number(quantityChange),
          reason,
        }),
      });
      showToast('Penyesuaian stok berhasil disimpan');
      setSelected(null);
      setReason('');
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Manajemen Inventaris</h1>
          <p className="text-sm text-zinc-500">Pantau stok varian, notifikasi low-stock & riwayat mutasi</p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold bg-surface px-3.5 py-2 rounded-lg border border-zinc-200 cursor-pointer">
          <input
            type="checkbox"
            checked={lowOnly}
            onChange={(e) => setLowOnly(e.target.checked)}
          />
          <AlertTriangle className="w-4 h-4 text-amber-600" /> Tampilkan Low-Stock Saja
        </label>
      </div>

      <div className="bg-surface rounded-2xl border border-zinc-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/60 text-xs text-zinc-600 border-b border-zinc-200">
            <tr>
              <th className="p-4">SKU</th>
              <th className="p-4">Produk & Varian</th>
              <th className="p-4">Stok</th>
              <th className="p-4">Status</th>
              <th className="p-4">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {inventory.map((row) => (
              <tr key={row.id}>
                <td className="p-4 font-mono text-xs font-semibold">{row.sku}</td>
                <td className="p-4">
                  <p className="font-semibold text-ink">{row.product.name}</p>
                  <p className="text-xs text-zinc-500">
                    {row.size.name} / {row.color.name}
                  </p>
                </td>
                <td className="p-4 font-bold">{row.stock}</td>
                <td className="p-4">
                  {row.stock === 0 ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                      Habis
                    </span>
                  ) : row.isLowStock ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                      Menipis (≤{row.lowStockThreshold})
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      Aman
                    </span>
                  )}
                </td>
                <td className="p-4">
                  <button
                    onClick={() => setSelected(row)}
                    className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-muted text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Sliders className="w-3.5 h-3.5" /> Sesuaikan Stok
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Stock History */}
      <div className="bg-surface p-6 rounded-2xl border border-zinc-200 space-y-4">
        <h2 className="font-semibold text-base text-ink">Riwayat Mutasi Stok (Stock History)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="py-2 pr-3">Waktu</th>
                <th className="py-2 pr-3">SKU</th>
                <th className="py-2 pr-3">Tipe</th>
                <th className="py-2 pr-3">Perubahan</th>
                <th className="py-2 pr-3">Sebelum → Sesudah</th>
                <th className="py-2 pr-3">Alasan</th>
                <th className="py-2">Aktor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="py-2.5 pr-3 text-zinc-500">{formatDate(h.createdAt)}</td>
                  <td className="py-2.5 pr-3 font-mono font-semibold">{h.variant.sku}</td>
                  <td className="py-2.5 pr-3">{h.mutationType}</td>
                  <td
                    className={`py-2.5 pr-3 font-bold ${
                      h.quantityChange > 0 ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {h.quantityChange > 0 ? `+${h.quantityChange}` : h.quantityChange}
                  </td>
                  <td className="py-2.5 pr-3">
                    {h.stockBefore} → <strong>{h.stockAfter}</strong>
                  </td>
                  <td className="py-2.5 pr-3 text-zinc-600">{h.reason}</td>
                  <td className="py-2.5 text-zinc-500">{h.changedByUser?.name || 'System'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleAdjust}
            className="bg-surface rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl text-sm"
          >
            <h3 className="font-display text-lg font-bold">
              Penyesuaian Stok: {selected.sku}
            </h3>
            <p className="text-xs text-zinc-500">
              {selected.product.name} ({selected.size.name}/{selected.color.name}) — Stok saat ini:{' '}
              <strong>{selected.stock}</strong>
            </p>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Perubahan Jumlah (gunakan minus untuk mengurangi, mis. -2 atau +15)
              </label>
              <input
                type="number"
                required
                value={quantityChange}
                onChange={(e) => setQuantityChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Alasan Penyesuaian</label>
              <input
                required
                minLength={3}
                placeholder="Contoh: Restock supplier batch #12"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-lg border border-zinc-300"
              >
                Batal
              </button>
              <button className="px-4 py-2 rounded-lg bg-ink text-white font-semibold">
                Simpan Penyesuaian
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
