import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Category, ColorOption, ProductSummary, SizeOption } from '../types';
import { ProductCard } from '../components/ProductCard';

interface FilterOptions {
  sizes: SizeOption[];
  colors: ColorOption[];
  categories: Category[];
  priceRange: { min: number; max: number };
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [options, setOptions] = useState<FilterOptions | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sizeId = searchParams.get('sizeId') || '';
  const colorId = searchParams.get('colorId') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = useState(search);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    apiRequest<FilterOptions>('/filters/options').then((res) => setOptions(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (sizeId) params.set('sizeId', sizeId);
    if (colorId) params.set('colorId', colorId);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (sort) params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    apiRequest<ProductSummary[]>(`/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.data);
        if (res.meta) setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  }, [search, category, sizeId, colorId, minPrice, maxPrice, sort, page]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setMinInput('');
    setMaxInput('');
    setSearchParams({});
  };

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (minInput) next.set('minPrice', minInput);
    else next.delete('minPrice');
    if (maxInput) next.set('maxPrice', maxInput);
    else next.delete('maxPrice');
    next.set('page', '1');
    setSearchParams(next);
  };

  const filterSidebar = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-ink">
          Filter Produk
        </h2>
        <button
          onClick={resetFilters}
          className="text-xs font-medium text-accent hover:underline"
        >
          Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-700 mb-2.5">Kategori</h3>
        <div className="space-y-1.5">
          <button
            onClick={() => updateParam('category', '')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-sm ${
              !category ? 'bg-ink text-white font-medium' : 'hover:bg-muted text-zinc-700'
            }`}
          >
            Semua Kategori
          </button>
          {options?.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateParam('category', cat.slug)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm ${
                category === cat.slug
                  ? 'bg-ink text-white font-medium'
                  : 'hover:bg-muted text-zinc-700'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-700 mb-2.5">Rentang Harga (IDR)</h3>
        <form onSubmit={applyPrice} className="space-y-2">
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              className="w-1/2 px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300"
            />
            <input
              type="number"
              min={0}
              placeholder="Max"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              className="w-1/2 px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300"
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 rounded-lg bg-muted hover:bg-zinc-200 text-xs font-semibold text-ink"
          >
            Terapkan Harga
          </button>
        </form>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-700 mb-2.5">Ukuran</h3>
        <div className="flex flex-wrap gap-1.5">
          {options?.sizes.map((s) => (
            <button
              key={s.id}
              onClick={() => updateParam('sizeId', sizeId === s.id ? '' : s.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                sizeId === s.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface border-zinc-200 text-zinc-700 hover:border-ink'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-700 mb-2.5">Warna</h3>
        <div className="flex flex-wrap gap-2">
          {options?.colors.map((c) => (
            <button
              key={c.id}
              onClick={() => updateParam('colorId', colorId === c.id ? '' : c.id)}
              title={c.name}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-all ${
                colorId === c.id
                  ? 'border-accent ring-2 ring-accent/20 bg-surface font-semibold'
                  : 'border-zinc-200 bg-surface hover:border-zinc-400'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-zinc-300"
                style={{ backgroundColor: c.hexCode }}
              />
              {c.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Katalog Produk</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Menampilkan {meta.total} produk fashion pilihan
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParam('search', searchInput);
            }}
            className="relative flex-1 sm:w-64"
          >
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari produk..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-surface border border-zinc-200 rounded-lg focus:outline-none focus:border-accent"
            />
          </form>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="px-3 py-2 text-sm bg-surface border border-zinc-200 rounded-lg focus:outline-none focus:border-accent"
          >
            <option value="newest">Terbaru</option>
            <option value="price_asc">Harga Terendah</option>
            <option value="price_desc">Harga Tertinggi</option>
            <option value="rating_desc">Rating Tertinggi</option>
            <option value="best_selling">Terlaris</option>
          </select>

          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 bg-surface text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filter
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="hidden lg:block bg-surface p-6 rounded-2xl border border-zinc-200 h-fit sticky top-24">
          {filterSidebar}
        </aside>

        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="aspect-[3/4] bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-surface rounded-2xl border border-zinc-200 p-12 text-center space-y-3">
              <p className="font-semibold text-ink">Tidak ada produk yang sesuai filter</p>
              <p className="text-sm text-zinc-500">
                Coba ubah kata kunci atau reset filter pencarian Anda.
              </p>
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-lg bg-ink text-white text-sm font-medium"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {meta.totalPages > 1 && (
                <div className="mt-10 flex justify-center gap-2">
                  {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => updateParam('page', String(p))}
                      className={`w-9 h-9 rounded-lg text-sm font-semibold ${
                        p === meta.page
                          ? 'bg-ink text-white'
                          : 'bg-surface border border-zinc-200 text-zinc-700 hover:bg-muted'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/40 flex justify-end">
          <div className="w-80 max-w-full bg-surface h-full p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold text-ink">Filter</span>
              <button onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}
    </div>
  );
}
