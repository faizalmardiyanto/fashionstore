import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Order } from '../types';
import { formatIDR } from '../lib/format';
import { useToast } from '../context/ToastContext';
import { PaymentStatusBadge } from '../components/StatusBadge';

export function PaymentSandboxPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;
    apiRequest<Order>(`/orders/${orderNumber}`)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  const simulatePayment = async (outcome: 'PAID' | 'FAILED' | 'EXPIRED') => {
    if (!order) return;
    setProcessing(true);
    try {
      const res = await apiRequest<Order>('/payments/sandbox/callback', {
        method: 'POST',
        body: JSON.stringify({ orderNumber: order.orderNumber, outcome }),
      });
      setOrder(res.data);
      if (outcome === 'PAID') {
        showToast('Pembayaran sandbox berhasil dikonfirmasi!');
        navigate(`/orders/${order.orderNumber}`);
      } else {
        showToast(`Status pembayaran disimulasikan menjadi ${outcome}`, 'error');
      }
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="max-w-xl mx-auto px-4 py-16 h-64 bg-muted rounded-2xl animate-pulse" />;
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="font-semibold">Pesanan tidak ditemukan</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-surface rounded-2xl border border-zinc-200 p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-accent" />
            <div>
              <h1 className="font-display text-xl font-bold text-ink">
                Payment Gateway Sandbox
              </h1>
              <p className="text-xs text-zinc-500">Order #{order.orderNumber}</p>
            </div>
          </div>
          {order.payment && <PaymentStatusBadge status={order.payment.status} />}
        </div>

        <div className="p-4 rounded-xl bg-muted space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-600">Metode Pembayaran</span>
            <span className="font-semibold text-ink">{order.payment?.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-600">ID Transaksi Sandbox</span>
            <span className="font-mono text-xs text-ink">
              {order.payment?.gatewayTransactionId}
            </span>
          </div>
          <div className="flex justify-between text-base font-bold text-ink pt-2 border-t border-zinc-200">
            <span>Total Pembayaran</span>
            <span>{formatIDR(order.totalAmount)}</span>
          </div>
        </div>

        {order.payment?.status !== 'PAID' && order.status !== 'CANCELLED' ? (
          <div className="space-y-3">
            <p className="text-xs text-zinc-500">
              Pilih simulasi hasil pembayaran sandbox di bawah ini untuk memicu callback pembayaran secara real-time:
            </p>
            <button
              disabled={processing}
              onClick={() => simulatePayment('PAID')}
              className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" /> Simulasikan Pembayaran Berhasil (PAID)
            </button>
            <div className="grid grid-cols-2 gap-3">
              <button
                disabled={processing}
                onClick={() => simulatePayment('FAILED')}
                className="py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Simulasi Gagal
              </button>
              <button
                disabled={processing}
                onClick={() => simulatePayment('EXPIRED')}
                className="py-2.5 rounded-lg border border-zinc-300 text-zinc-700 hover:bg-muted text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Clock className="w-4 h-4" /> Simulasi Kedaluwarsa
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-3">
            <Link
              to={`/orders/${order.orderNumber}`}
              className="inline-block w-full py-3 rounded-lg bg-ink text-white text-sm font-semibold"
            >
              Lihat Detail & Pelacakan Pesanan
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
