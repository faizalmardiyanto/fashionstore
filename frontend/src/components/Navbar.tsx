import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User as UserIcon,
  Search,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, cartCount, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="font-display text-xl font-bold tracking-tight text-ink">
            Fashion<span className="text-accent">Store</span>
          </Link>
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-zinc-600">
            <Link to="/products" className="hover:text-ink transition-colors">
              Katalog
            </Link>
            <Link to="/products?category=pakaian" className="hover:text-ink transition-colors">
              Pakaian
            </Link>
            <Link to="/products?category=celana" className="hover:text-ink transition-colors">
              Celana
            </Link>
            <Link to="/products?category=sepatu" className="hover:text-ink transition-colors">
              Sepatu
            </Link>
            <Link to="/products?category=tas" className="hover:text-ink transition-colors">
              Tas
            </Link>
            <Link to="/products?category=aksesoris" className="hover:text-ink transition-colors">
              Aksesoris
            </Link>
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden lg:flex items-center flex-1 max-w-xs relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari kemeja, sepatu, tas..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-muted/70 border border-zinc-200 rounded-full focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
          />
        </form>

        <div className="hidden md:flex items-center gap-3">
          {user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Admin Panel
            </Link>
          )}

          {(!user || user.role === 'CUSTOMER') && (
            <Link
              to="/cart"
              className="relative p-2 rounded-lg hover:bg-muted text-ink transition-colors"
              aria-label="Keranjang Belanja"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'CUSTOMER' && (
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-muted text-xs font-medium text-zinc-700"
                >
                  <Package className="w-4 h-4" />
                  Pesanan
                </Link>
              )}
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-muted text-xs font-medium text-ink"
              >
                <UserIcon className="w-4 h-4" />
                {user.name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-red-50 text-zinc-500 hover:text-red-600 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 text-sm font-medium text-zinc-700 hover:text-ink"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-4 py-1.5 text-sm font-medium rounded-lg bg-ink text-white hover:bg-zinc-800 transition-colors"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          {(!user || user.role === 'CUSTOMER') && (
            <Link to="/cart" className="relative p-2 text-ink">
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 min-w-[16px] h-[16px] px-1 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg hover:bg-muted text-ink"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 bg-surface px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari produk..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-muted rounded-lg focus:outline-none"
            />
          </form>
          <div className="flex flex-col gap-2 text-sm font-medium">
            <Link to="/products" onClick={() => setMobileOpen(false)} className="py-1.5">
              Semua Katalog
            </Link>
            <Link to="/products?category=pakaian" onClick={() => setMobileOpen(false)} className="py-1.5">
              Pakaian
            </Link>
            <Link to="/products?category=celana" onClick={() => setMobileOpen(false)} className="py-1.5">
              Celana
            </Link>
            <Link to="/products?category=sepatu" onClick={() => setMobileOpen(false)} className="py-1.5">
              Sepatu
            </Link>
            <Link to="/products?category=tas" onClick={() => setMobileOpen(false)} className="py-1.5">
              Tas & Aksesoris
            </Link>
          </div>
          <div className="pt-2 border-t border-zinc-200 flex flex-col gap-2 text-sm">
            {user ? (
              <>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="font-semibold text-accent">
                    Buka Admin Panel
                  </Link>
                )}
                {user.role === 'CUSTOMER' && (
                  <Link to="/orders" onClick={() => setMobileOpen(false)}>
                    Riwayat Pesanan
                  </Link>
                )}
                <Link to="/profile" onClick={() => setMobileOpen(false)}>
                  Profil Saya ({user.name})
                </Link>
                <button onClick={handleLogout} className="text-left text-red-600 font-medium">
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-zinc-300 font-medium"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-ink text-white font-medium"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
