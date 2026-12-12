import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, Truck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Category, ProductSummary, PromotionalBanner } from '../types';
import { ProductCard } from '../components/ProductCard';

interface HomepageData {
  banners: PromotionalBanner[];
  categories: Category[];
  featuredProducts: ProductSummary[];
  newArrivals: ProductSummary[];
  bestSellers: ProductSummary[];
}

export function HomePage() {
  const [data, setData] = useState<HomepageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<HomepageData>('/homepage')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="h-80 bg-muted rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[3/4] bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="bg-ink text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" /> Koleksi Editorial 2026
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight">
              Gaya Minimalis untuk Keseharian Modern.
            </h1>
            <p className="text-zinc-300 text-base leading-relaxed max-w-lg">
              Temukan pakaian, celana, sepatu, tas, dan aksesoris berkualitas dengan
              ketersediaan stok varian ukuran & warna secara real-time.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-colors"
              >
                Jelajahi Katalog <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products?sort=best_selling"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
              >
                Produk Terlaris
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden bg-zinc-800 aspect-[3/4]">
              <img
                src="/uploads/products/kemeja-linen-1.svg"
                alt="Koleksi Kemeja Linen"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden bg-zinc-800 aspect-[3/4] mt-6">
              <img
                src="/uploads/products/tote-bag-1.svg"
                alt="Koleksi Tote Bag Kulit"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface p-5 rounded-xl border border-zinc-200 flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-muted text-accent">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink">Stok Varian Real-Time</h3>
              <p className="text-xs text-zinc-500">Akurat per kombinasi ukuran & warna</p>
            </div>
          </div>
          <div className="bg-surface p-5 rounded-xl border border-zinc-200 flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-muted text-accent">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink">Pengiriman Terlacak</h3>
              <p className="text-xs text-zinc-500">Reguler, Express, hingga Same-Day</p>
            </div>
          </div>
          <div className="bg-surface p-5 rounded-xl border border-zinc-200 flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-muted text-accent">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink">Transaksi Aman</h3>
              <p className="text-xs text-zinc-500">Terintegrasi Payment Gateway Sandbox</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      {data && data.categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-ink">
                Kategori Pilihan
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                Telusuri koleksi fashion sesuai kebutuhan Anda
              </p>
            </div>
            <Link to="/products" className="text-sm font-semibold text-accent hover:underline">
              Lihat Semua
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className="bg-surface p-5 rounded-xl border border-zinc-200 hover:border-accent hover:shadow-sm transition-all group"
              >
                <p className="font-semibold text-ink group-hover:text-accent">{cat.name}</p>
                <p className="text-xs text-zinc-500 mt-1">
                  {cat.productCount ?? 0} produk
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Promotional Banners */}
      {data && data.banners.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.banners.map((banner, idx) => (
              <Link
                key={banner.id}
                to={banner.targetUrl}
                className={`rounded-2xl p-8 flex flex-col justify-between min-h-[200px] transition-transform hover:-translate-y-0.5 ${
                  idx % 2 === 0
                    ? 'bg-ink text-white'
                    : 'bg-accent text-white'
                }`}
              >
                <div>
                  <span className="text-xs uppercase tracking-widest opacity-80">
                    Promo Spesial
                  </span>
                  <h3 className="font-display text-2xl font-bold mt-2">{banner.title}</h3>
                  <p className="text-sm opacity-85 mt-2 max-w-md">{banner.subtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold mt-6">
                  Belanja Koleksi <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {data && data.featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-ink">
              Produk Unggulan
            </h2>
            <Link to="/products" className="text-sm font-semibold text-accent hover:underline">
              Lihat Katalog
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {data.featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {data && data.newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-ink">
              Produk Terbaru
            </h2>
            <Link
              to="/products?sort=newest"
              className="text-sm font-semibold text-accent hover:underline"
            >
              Semua Terbaru
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {data.newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {data && data.bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-ink">
              Paling Laris
            </h2>
            <Link
              to="/products?sort=best_selling"
              className="text-sm font-semibold text-accent hover:underline"
            >
              Semua Terlaris
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {data.bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
