import { OrderStatus, PaymentStatus } from '../types';

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  PENDING_PAYMENT: {
    label: 'Menunggu Pembayaran',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  PAID: {
    label: 'Dibayar',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  PROCESSING: {
    label: 'Diproses',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-200',
  },
  SHIPPED: {
    label: 'Dikirim',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  DELIVERED: {
    label: 'Selesai',
    badgeClass: 'bg-green-100 text-green-800 border-green-200',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    badgeClass: 'bg-red-100 text-red-800 border-red-200',
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: 'Belum Dibayar',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  PAID: {
    label: 'Lunas',
    badgeClass: 'bg-green-100 text-green-800 border-green-200',
  },
  FAILED: {
    label: 'Gagal',
    badgeClass: 'bg-red-100 text-red-800 border-red-200',
  },
  EXPIRED: {
    label: 'Kedaluwarsa',
    badgeClass: 'bg-zinc-200 text-zinc-700 border-zinc-300',
  },
  REFUNDED: {
    label: 'Dikembalikan',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
  },
};
