import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-ink text-zinc-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <h3 className="font-display text-2xl font-bold text-white">
            Fashion<span className="text-amber-400">Store</span>
          </h3>
          <p className="mt-3 text-sm text-zinc-400 max-w-md leading-relaxed">
            Platform e-commerce ritel fashion modern yang menghadirkan koleksi pakaian,
            celana, sepatu, tas, dan aksesoris pilihan dengan stok varian real-time dan
            pengiriman transparan.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            Kategori
          </h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li><Link to="/products?category=pakaian" className="hover:text-white">Pakaian</Link></li>
            <li><Link to="/products?category=celana" className="hover:text-white">Celana</Link></li>
            <li><Link to="/products?category=sepatu" className="hover:text-white">Sepatu</Link></li>
            <li><Link to="/products?category=tas" className="hover:text-white">Tas</Link></li>
            <li><Link to="/products?category=aksesoris" className="hover:text-white">Aksesoris</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            Layanan Pelanggan
          </h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li><Link to="/orders" className="hover:text-white">Lacak Pesanan</Link></li>
            <li><Link to="/profile" className="hover:text-white">Kelola Akun & Alamat</Link></li>
            <li><Link to="/cart" className="hover:text-white">Keranjang Belanja</Link></li>
            <li><span className="text-zinc-500">cs@fashionstore.id</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-zinc-800 py-4 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} FashionStore Retail E-Commerce. All rights reserved.
      </div>
    </footer>
  );
}
