import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { ProductSummary } from '../types';
import { formatIDR } from '../lib/format';

export function ProductCard({ product }: { product: ProductSummary }) {
  const outOfStock = product.totalStock <= 0;

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group bg-surface rounded-xl border border-zinc-200/80 overflow-hidden hover:shadow-md transition-all flex flex-col"
    >
      <div className="relative aspect-[3/4] bg-muted overflow-hidden">
        {product.primaryImage ? (
          <img
            src={product.primaryImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-400 text-xs">
            No Image
          </div>
        )}
        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-ink text-[11px] font-medium px-2.5 py-1 rounded-full">
          {product.category.name}
        </span>
        {outOfStock && (
          <span className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-ink text-xs font-semibold px-3 py-1.5 rounded-full">
              Stok Habis
            </span>
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1 justify-between gap-2">
        <div>
          <h3 className="font-semibold text-sm text-ink line-clamp-2 group-hover:text-accent transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-1 mt-1.5 text-xs text-zinc-500">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium text-ink">
              {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'Baru'}
            </span>
            {product.reviewCount > 0 && <span>({product.reviewCount})</span>}
          </div>
        </div>
        <p className="text-sm font-bold text-ink">{formatIDR(product.basePrice)}</p>
      </div>
    </Link>
  );
}
