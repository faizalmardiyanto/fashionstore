import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Star, Check } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { ProductDetail } from '../types';
import { formatDate, formatIDR } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, refreshCartCount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [selectedSizeId, setSelectedSizeId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setActiveImgIdx(0);
    setQuantity(1);
    apiRequest<ProductDetail>(`/products/${slug}`)
      .then((res) => {
        setProduct(res.data);
        const firstInStock =
          res.data.variants.find((v) => v.stock > 0) ?? res.data.variants[0];
        if (firstInStock) {
          setSelectedColorId(firstInStock.color.id);
          setSelectedSizeId(firstInStock.size.id);
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const uniqueColors = useMemo(() => {
    if (!product) return [];
    const map = new Map<string, ProductDetail['variants'][0]['color']>();
    for (const v of product.variants) map.set(v.color.id, v.color);
    return Array.from(map.values());
  }, [product]);

  const uniqueSizes = useMemo(() => {
    if (!product) return [];
    const map = new Map<string, ProductDetail['variants'][0]['size']>();
    for (const v of product.variants) map.set(v.size.id, v.size);
    return Array.from(map.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }, [product]);

  const selectedVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find(
        (v) => v.color.id === selectedColorId && v.size.id === selectedSizeId
      ) ?? null
    );
  }, [product, selectedColorId, selectedSizeId]);

  const handleAddToCart = async () => {
    if (!user) {
      showToast('Silakan masuk terlebih dahulu untuk berbelanja', 'error');
      navigate('/login');
      return;
    }
    if (user.role === 'ADMIN') {
      showToast('Akun Admin tidak dapat melakukan pembelian', 'error');
      return;
    }
    if (!selectedVariant || selectedVariant.stock < 1) {
      showToast('Varian ukuran & warna tidak tersedia', 'error');
      return;
    }
    setAdding(true);
    try {
      await apiRequest('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ variantId: selectedVariant.id, quantity }),
      });
      await refreshCartCount();
      showToast('Berhasil ditambahkan ke keranjang');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="aspect-[3/4] bg-muted rounded-2xl animate-pulse" />
        <div className="space-y-4">
          <div className="h-8 bg-muted rounded w-3/4 animate-pulse" />
          <div className="h-6 bg-muted rounded w-1/3 animate-pulse" />
          <div className="h-32 bg-muted rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Produk tidak ditemukan</h1>
        <Link to="/products" className="inline-block px-5 py-2.5 rounded-lg bg-ink text-white text-sm">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const displayPrice = selectedVariant?.effectivePrice ?? product.basePrice;
  const activeImage = product.images[activeImgIdx]?.imageUrl ?? null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-muted border border-zinc-200">
            {activeImage ? (
              <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-400">
                No Image
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImgIdx(idx)}
                  className={`w-20 aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all ${
                    activeImgIdx === idx ? 'border-accent' : 'border-transparent opacity-70'
                  }`}
                >
                  <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Variant Picker */}
        <div className="space-y-6">
          <div>
            <Link
              to={`/products?category=${product.category.slug}`}
              className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline"
            >
              {product.category.name}
            </Link>
            <h1 className="font-display text-3xl font-bold text-ink mt-1">{product.name}</h1>
            <div className="flex items-center gap-3 mt-2 text-sm text-zinc-600">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'Belum ada rating'}
              </span>
              <span>•</span>
              <span>{product.reviewCount} Ulasan</span>
            </div>
            <p className="text-2xl font-bold text-ink mt-4">{formatIDR(displayPrice)}</p>
          </div>

          <p className="text-sm text-zinc-600 leading-relaxed">{product.description}</p>

          {/* Color Selector */}
          <div>
            <p className="text-xs font-semibold text-zinc-700 mb-2">
              Warna:{' '}
              <span className="text-ink">
                {uniqueColors.find((c) => c.id === selectedColorId)?.name || '-'}
              </span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {uniqueColors.map((col) => {
                const isSelected = col.id === selectedColorId;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      setSelectedColorId(col.id);
                      setQuantity(1);
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                      isSelected
                        ? 'border-ink bg-ink text-white'
                        : 'border-zinc-300 bg-surface text-ink hover:border-ink'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-zinc-300 flex items-center justify-center"
                      style={{ backgroundColor: col.hexCode }}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 text-white mix-blend-difference" />}
                    </span>
                    {col.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <p className="text-xs font-semibold text-zinc-700 mb-2">Ukuran:</p>
            <div className="flex flex-wrap gap-2">
              {uniqueSizes.map((sz) => {
                const match = product.variants.find(
                  (v) => v.color.id === selectedColorId && v.size.id === sz.id
                );
                const disabled = !match || match.stock <= 0;
                const isSelected = sz.id === selectedSizeId;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => {
                      setSelectedSizeId(sz.id);
                      setQuantity(1);
                    }}
                    className={`min-w-[48px] px-3.5 py-2 rounded-lg text-sm font-semibold border transition-all ${
                      isSelected
                        ? 'bg-ink text-white border-ink'
                        : disabled
                        ? 'bg-muted text-zinc-400 border-zinc-200 line-through'
                        : 'bg-surface text-ink border-zinc-300 hover:border-ink'
                    }`}
                  >
                    {sz.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock & Quantity */}
          <div className="p-4 rounded-xl bg-muted/80 border border-zinc-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-600">
                SKU: <span className="font-mono font-semibold text-ink">{selectedVariant?.sku || '-'}</span>
              </span>
              {selectedVariant ? (
                selectedVariant.stock > 0 ? (
                  <span className="font-semibold text-emerald-700">
                    Stok tersedia: {selectedVariant.stock} unit
                  </span>
                ) : (
                  <span className="font-semibold text-red-600">Stok habis untuk varian ini</span>
                )
              ) : (
                <span className="font-semibold text-zinc-500">Kombinasi tidak tersedia</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center border border-zinc-300 rounded-lg bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-zinc-600 hover:text-ink"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedVariant?.stock || 1, q + 1)
                    )
                  }
                  disabled={!selectedVariant || quantity >= selectedVariant.stock}
                  className="p-2.5 text-zinc-600 hover:text-ink disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding || !selectedVariant || selectedVariant.stock <= 0}
                className="flex-1 py-3 px-6 rounded-lg bg-ink hover:bg-zinc-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {adding ? 'Menambahkan...' : 'Tambah ke Keranjang'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="border-t border-zinc-200 pt-12">
        <h2 className="font-display text-2xl font-bold text-ink mb-6">
          Ulasan Pelanggan ({product.reviewCount})
        </h2>
        {product.reviews.length === 0 ? (
          <p className="text-sm text-zinc-500">Belum ada ulasan untuk produk ini.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {product.reviews.map((rev) => (
              <div key={rev.id} className="bg-surface p-5 rounded-xl border border-zinc-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-ink">{rev.customerName}</span>
                  <span className="text-xs text-zinc-400">{formatDate(rev.createdAt)}</span>
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }, (_, idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-zinc-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {product.relatedProducts.length > 0 && (
        <section className="border-t border-zinc-200 pt-12">
          <h2 className="font-display text-2xl font-bold text-ink mb-6">Produk Terkait</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {product.relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
