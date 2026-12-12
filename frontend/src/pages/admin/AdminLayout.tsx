import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Users,
  MessageSquare,
  BarChart3,
  Store,
  Menu,
  X,
} from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Produk & Varian', icon: Package },
  { to: '/admin/inventory', label: 'Inventaris & Stok', icon: Boxes },
  { to: '/admin/orders', label: 'Pesanan', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Pelanggan', icon: Users },
  { to: '/admin/reviews', label: 'Moderasi Ulasan', icon: MessageSquare },
  { to: '/admin/reports', label: 'Laporan', icon: BarChart3 },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        <div className="px-3 py-2 mb-6">
          <p className="font-display text-lg font-bold text-ink">
            Fashion<span className="text-accent">Store</span>
          </p>
          <p className="text-[11px] text-zinc-500 uppercase tracking-wider font-semibold">
            Admin Console
          </p>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-ink text-white'
                      : 'text-zinc-600 hover:bg-muted hover:text-ink'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <Link
        to="/"
        className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-ink hover:bg-muted"
      >
        <Store className="w-4 h-4 text-accent" /> Kembali ke Toko
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas flex">
      <aside className="hidden lg:block w-64 bg-surface border-r border-zinc-200 shrink-0">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/40 flex">
          <div className="w-64 bg-surface h-full relative">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1 text-zinc-500"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-surface border-b border-zinc-200 px-4 h-14 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-ink">Admin Console</span>
          <Link to="/" className="text-xs font-semibold text-accent">
            Toko
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
