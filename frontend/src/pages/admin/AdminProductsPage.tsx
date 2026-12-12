import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, Layers } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Category, ColorOption, SizeOption } from '../../types';
import { formatIDR } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  isFeatured: boolean;
  isActive: boolean;
  category: Category;
  images: Array<{ id: string; imageUrl: string; isPrimary: boolean }>;
  variants: Array<{
    id: string;
    sku: string;
    stock: number;
    size: SizeOption;
    color: ColorOption;
    isActive: boolean;
  }>;
}

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sizes, setSizes] = useState<SizeOption[]>([]);
  const [colors, setColors] = useState<ColorOption[]>([]);
  const [tab, setTab] = useState<'products' | 'masters'>('products');

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: '',
    categoryId: '',
    basePrice: '250000',
    description: '',
    isFeatured: false,
    sku: '',
    sizeId: '',
    colorId: '',
    stock: '10',
  });

  const [newCatName, setNewCatName] = useState('');
  const [newSizeName, setNewSizeName] = useState('');
  const [newColor, setNewColor] = useState({ name: '', hexCode: '#18181B' });

  const [variantModalProduct, setVariantModalProduct] = useState<AdminProduct | null>(null);
  const [variantForm, setVariantForm] = useState({ sizeId: '', colorId: '', sku: '', stock: '10' });

  const loadAll = async () => {
    const [pRes, cRes, sRes, colRes] = await Promise.all([
      apiRequest<AdminProduct[]>('/admin/products'),
      apiRequest<Category[]>('/admin/categories'),
      apiRequest<SizeOption[]>('/admin/sizes'),
      apiRequest<ColorOption[]>('/admin/colors'),
    ]);
    setProducts(pRes.data);
    setCategories(cRes.data);
    setSizes(sRes.data);
    setColors(colRes.data);
    setForm((f) => ({
      ...f,
      categoryId: f.categoryId || cRes.data[0]?.id || '',
      sizeId: f.sizeId || sRes.data[0]?.id || '',
      colorId: f.colorId || colRes.data[0]?.id || '',
    }));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          categoryId: form.categoryId,
          basePrice: Number(form.basePrice),
          description: form.description,
          isFeatured: form.isFeatured,
          variants: [
            {
              sizeId: form.sizeId,
              colorId: form.colorId,
              sku: form.sku,
              stock: Number(form.stock),
            },
          ],
        }),
      });
      showToast('Produk & varian awal dibuat');
      setShowCreate(false);
      setForm({ ...form, name: '', description: '', sku: '' });
      loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleUploadImage = async (productId: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    fd.append('isPrimary', 'true');
    try {
      await apiRequest(`/admin/products/${productId}/images`, {
        method: 'POST',
        body: fd,
      });
      showToast('Gambar produk berhasil diunggah');
      loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await apiRequest(`/admin/products/${id}`, { method: 'DELETE' });
      showToast(res.message);
      loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleAddVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variantModalProduct) return;
    try {
      await apiRequest(`/admin/products/${variantModalProduct.id}/variants`, {
        method: 'POST',
        body: JSON.stringify({
          sizeId: variantForm.sizeId || sizes[0]?.id,
          colorId: variantForm.colorId || colors[0]?.id,
          sku: variantForm.sku,
          stock: Number(variantForm.stock),
        }),
      });
      showToast('Varian ditambahkan');
      setVariantModalProduct(null);
      setVariantForm({ sizeId: '', colorId: '', sku: '', stock: '10' });
      loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Manajemen Produk</h1>
          <p className="text-sm text-zinc-500">Kelola produk, gambar, kategori, ukuran, warna & varian</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('products')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold ${
              tab === 'products' ? 'bg-ink text-white' : 'bg-surface border border-zinc-200'
            }`}
          >
            Daftar Produk
          </button>
          <button
            onClick={() => setTab('masters')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold ${
              tab === 'masters' ? 'bg-ink text-white' : 'bg-surface border border-zinc-200'
            }`}
          >
            Kategori, Ukuran & Warna
          </button>
          {tab === 'products' && (
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Tambah Produk
            </button>
          )}
        </div>
      </div>

      {tab === 'products' ? (
        <>
          {showCreate && (
            <form
              onSubmit={handleCreateProduct}
              className="bg-surface p-6 rounded-2xl border border-zinc-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm"
            >
              <h2 className="md:col-span-3 font-semibold text-base">Tambah Produk Baru</h2>
              <input
                required
                placeholder="Nama Produk"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                type="number"
                required
                min={1000}
                placeholder="Harga Dasar (IDR)"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <textarea
                required
                minLength={10}
                placeholder="Deskripsi produk..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="md:col-span-3 px-3 py-2 rounded-lg border border-zinc-300"
              />
              <input
                required
                placeholder="SKU Varian Awal (mis. KMJ-01-M-BLK)"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <div className="flex gap-2">
                <select
                  value={form.sizeId}
                  onChange={(e) => setForm({ ...form, sizeId: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg border border-zinc-300"
                >
                  {sizes.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <select
                  value={form.colorId}
                  onChange={(e) => setForm({ ...form, colorId: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg border border-zinc-300"
                >
                  {colors.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <input
                type="number"
                required
                min={0}
                placeholder="Stok Awal"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <div className="md:col-span-3 flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Tampilkan di Produk Unggulan
                </label>
                <button className="px-5 py-2 rounded-lg bg-ink text-white text-xs font-semibold">
                  Simpan Produk
                </button>
              </div>
            </form>
          )}

          <div className="bg-surface rounded-2xl border border-zinc-200 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/60 text-xs text-zinc-600 border-b border-zinc-200">
                <tr>
                  <th className="p-4">Produk</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Harga</th>
                  <th className="p-4">Varian & Stok</th>
                  <th className="p-4">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]?.imageUrl || '/uploads/products/kemeja-linen-1.svg'}
                          alt=""
                          className="w-10 h-12 rounded-lg object-cover bg-muted"
                        />
                        <div>
                          <p className="font-semibold text-ink">{p.name}</p>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full ${
                              p.isActive ? 'bg-green-100 text-green-700' : 'bg-zinc-200 text-zinc-600'
                            }`}
                          >
                            {p.isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-zinc-600">{p.category.name}</td>
                    <td className="p-4 font-semibold">{formatIDR(p.basePrice)}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {p.variants.map((v) => (
                          <span
                            key={v.id}
                            className="text-[11px] px-2 py-0.5 rounded bg-muted border border-zinc-200"
                          >
                            {v.size.name}/{v.color.name}: <strong>{v.stock}</strong>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setVariantModalProduct(p)}
                          className="p-1.5 rounded-lg border border-zinc-200 hover:bg-muted text-xs inline-flex items-center gap-1"
                          title="Tambah Varian"
                        >
                          <Layers className="w-3.5 h-3.5" /> +Varian
                        </button>
                        <label
                          className="p-1.5 rounded-lg border border-zinc-200 hover:bg-muted text-xs inline-flex items-center gap-1 cursor-pointer"
                          title="Upload Gambar"
                        >
                          <Upload className="w-3.5 h-3.5" /> Foto
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadImage(p.id, file);
                            }}
                          />
                        </label>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                          title="Hapus / Nonaktifkan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Categories */}
          <div className="bg-surface p-5 rounded-2xl border border-zinc-200 space-y-4">
            <h2 className="font-semibold text-sm">Kategori</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiRequest('/admin/categories', {
                  method: 'POST',
                  body: JSON.stringify({ name: newCatName }),
                });
                setNewCatName('');
                loadAll();
                showToast('Kategori ditambahkan');
              }}
              className="flex gap-2"
            >
              <input
                required
                placeholder="Nama kategori..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-300 text-xs"
              />
              <button className="px-3 py-1.5 rounded-lg bg-ink text-white text-xs font-semibold">
                Tambah
              </button>
            </form>
            <ul className="space-y-1.5 text-sm">
              {categories.map((c) => (
                <li key={c.id} className="flex justify-between items-center py-1 border-b border-zinc-100">
                  <span>{c.name}</span>
                  <span className="text-xs text-zinc-400">{c.slug}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sizes */}
          <div className="bg-surface p-5 rounded-2xl border border-zinc-200 space-y-4">
            <h2 className="font-semibold text-sm">Ukuran (Sizes)</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiRequest('/admin/sizes', {
                  method: 'POST',
                  body: JSON.stringify({ name: newSizeName }),
                });
                setNewSizeName('');
                loadAll();
                showToast('Ukuran ditambahkan');
              }}
              className="flex gap-2"
            >
              <input
                required
                placeholder="mis. XXL / 43"
                value={newSizeName}
                onChange={(e) => setNewSizeName(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-300 text-xs"
              />
              <button className="px-3 py-1.5 rounded-lg bg-ink text-white text-xs font-semibold">
                Tambah
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => (
                <span key={s.id} className="px-2.5 py-1 rounded-lg bg-muted text-xs font-semibold">
                  {s.name}
                </span>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div className="bg-surface p-5 rounded-2xl border border-zinc-200 space-y-4">
            <h2 className="font-semibold text-sm">Warna (Colors)</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiRequest('/admin/colors', {
                  method: 'POST',
                  body: JSON.stringify(newColor),
                });
                setNewColor({ name: '', hexCode: '#18181B' });
                loadAll();
                showToast('Warna ditambahkan');
              }}
              className="flex gap-2"
            >
              <input
                required
                placeholder="Nama warna..."
                value={newColor.name}
                onChange={(e) => setNewColor({ ...newColor, name: e.target.value })}
                className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-300 text-xs"
              />
              <input
                type="color"
                value={newColor.hexCode}
                onChange={(e) => setNewColor({ ...newColor, hexCode: e.target.value })}
                className="w-9 h-8 rounded border border-zinc-300"
              />
              <button className="px-3 py-1.5 rounded-lg bg-ink text-white text-xs font-semibold">
                +
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-zinc-200 text-xs"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-zinc-300"
                    style={{ backgroundColor: c.hexCode }}
                  />
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Add Variant */}
      {variantModalProduct && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddVariant}
            className="bg-surface rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl text-sm"
          >
            <h3 className="font-display text-lg font-bold">
              Tambah Varian: {variantModalProduct.name}
            </h3>
            <select
              value={variantForm.sizeId || sizes[0]?.id}
              onChange={(e) => setVariantForm({ ...variantForm, sizeId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            >
              {sizes.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={variantForm.colorId || colors[0]?.id}
              onChange={(e) => setVariantForm({ ...variantForm, colorId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            >
              {colors.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              required
              placeholder="SKU unik"
              value={variantForm.sku}
              onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Stok awal"
              value={variantForm.stock}
              onChange={(e) => setVariantForm({ ...variantForm, stock: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setVariantModalProduct(null)}
                className="px-4 py-2 rounded-lg border border-zinc-300"
              >
                Batal
              </button>
              <button className="px-4 py-2 rounded-lg bg-ink text-white font-semibold">
                Simpan Varian
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
