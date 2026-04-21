import React, { useEffect, useState } from 'react';
import { getRestaurantOrders, updateOrderStatus } from '../hooks/useApi';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  pending: { color: 'bg-yellow-100 text-yellow-700', next: 'confirmed', nextLabel: 'Confirm Order' },
  confirmed: { color: 'bg-blue-100 text-blue-700', next: 'ready', nextLabel: 'Mark Ready' },
  ready: { color: 'bg-green-100 text-green-700', next: 'picked-up', nextLabel: 'Mark Picked Up' },
  'picked-up': { color: 'bg-gray-100 text-gray-600', next: null },
  cancelled: { color: 'bg-red-100 text-red-500', next: null },
};

export default function RestaurantOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');

  useEffect(() => {
    getRestaurantOrders()
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => o._id === id ? { ...o, status } : o));
      toast.success(`Order marked as ${status}`);
    } catch {
      toast.error('Failed to update');
    }
  };

  const filtered = orders.filter((o) => tab === 'all' ? true : o.status === tab);

  const counts = {
    pending: orders.filter((o) => o.status === 'pending').length,
    confirmed: orders.filter((o) => o.status === 'confirmed').length,
    ready: orders.filter((o) => o.status === 'ready').length,
    'picked-up': orders.filter((o) => o.status === 'picked-up').length,
  };

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-cream flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-cream">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="font-display text-3xl font-bold text-ink mb-8">Incoming Orders</h1>

        {/* Stat tabs */}
        <div className="flex gap-3 overflow-x-auto scrollbar-hide mb-6 pb-1">
          {[
            { key: 'pending', label: 'Pending', icon: '⏳' },
            { key: 'confirmed', label: 'Confirmed', icon: '✅' },
            { key: 'ready', label: 'Ready', icon: '🎉' },
            { key: 'picked-up', label: 'Picked Up', icon: '🏠' },
            { key: 'all', label: 'All', icon: '📋' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                tab === t.key ? 'border-ink bg-ink text-white' : 'border-gray-200 bg-white text-ink hover:border-gray-300'
              }`}
            >
              {t.icon} {t.label}
              {t.key !== 'all' && counts[t.key] > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${tab === t.key ? 'bg-white/20 text-white' : 'bg-brand-100 text-brand-700'}`}>
                  {counts[t.key]}
                </span>
              )}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <div className="text-5xl mb-3">📭</div>
            <p className="font-display text-xl font-bold text-ink mb-2">No {tab === 'all' ? '' : tab} orders</p>
            <p className="text-sm text-muted">Orders will appear here when customers place them</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((order) => {
              const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
              return (
                <div key={order._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-brand-100 rounded-xl flex items-center justify-center text-xl">
                        {order.customer?.name?.[0]?.toUpperCase() || '🧑'}
                      </div>
                      <div>
                        <p className="font-semibold text-ink">{order.customer?.name}</p>
                        <p className="text-xs text-muted">{order.customer?.email}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${sc.color}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-4 p-3 bg-gray-50 rounded-xl">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-ink text-sm">{order.listing?.title}</p>
                        <p className="text-xs text-muted mt-0.5">Qty: {order.quantity} · ₹{order.totalPrice}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted">Pickup Code</p>
                        <p className="font-display font-bold text-ink tracking-widest">{order.pickupCode}</p>
                      </div>
                    </div>
                    {order.notes && (
                      <p className="text-xs text-muted mt-2 italic">💬 "{order.notes}"</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xs text-muted">
                      {format(new Date(order.createdAt), 'dd MMM, h:mm a')}
                    </p>
                    {sc.next && (
                      <button
                        onClick={() => handleStatusUpdate(order._id, sc.next)}
                        className="bg-ink hover:bg-gray-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                      >
                        {sc.nextLabel} →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
