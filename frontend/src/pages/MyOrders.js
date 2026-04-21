import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders, cancelOrder } from '../hooks/useApi';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  pending: { color: 'bg-yellow-100 text-yellow-700', icon: '⏳', label: 'Pending' },
  confirmed: { color: 'bg-blue-100 text-blue-700', icon: '✅', label: 'Confirmed' },
  ready: { color: 'bg-green-100 text-green-700', icon: '🎉', label: 'Ready for Pickup' },
  'picked-up': { color: 'bg-gray-100 text-gray-600', icon: '🏠', label: 'Picked Up' },
  cancelled: { color: 'bg-red-100 text-red-600', icon: '❌', label: 'Cancelled' },
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    try {
      await cancelOrder(id);
      setOrders((prev) => prev.map((o) => o._id === id ? { ...o, status: 'cancelled' } : o));
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel');
    }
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
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="font-display text-3xl font-bold text-ink mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-7xl mb-4">🍽️</div>
            <h3 className="font-display text-2xl font-bold text-ink mb-2">No orders yet</h3>
            <p className="text-muted mb-6">Start by browsing food deals near you</p>
            <Link to="/browse" className="bg-brand-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-600 transition-colors">
              Browse Food
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
              return (
                <div key={order._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      <img
                        src={order.listing?.image ? `http://localhost:5000${order.listing.image}` : 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=80&h=80&fit=crop'}
                        alt=""
                        className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=80&h=80&fit=crop'; }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <h3 className="font-semibold text-ink">{order.listing?.title || 'Food Item'}</h3>
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${sc.color}`}>
                            {sc.icon} {sc.label}
                          </span>
                        </div>
                        <p className="text-sm text-muted mt-1">
                          🏪 {order.restaurant?.name} · {order.restaurant?.address}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted">
                          <span>Qty: <strong className="text-ink">{order.quantity}</strong></span>
                          <span>Total: <strong className="text-ink">₹{order.totalPrice}</strong></span>
                          <span>
                            {order.listing?.pickupTime?.start}–{order.listing?.pickupTime?.end}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Pickup code */}
                    {(order.status === 'confirmed' || order.status === 'pending' || order.status === 'ready') && (
                      <div className="mt-4 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted mb-1">Your Pickup Code</p>
                          <p className="font-display text-3xl font-bold text-ink tracking-widest">{order.pickupCode}</p>
                        </div>
                        <div className="text-4xl">🎫</div>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                      <p className="text-xs text-muted">
                        Ordered {format(new Date(order.createdAt), 'dd MMM yyyy, h:mm a')}
                      </p>
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleCancel(order._id)}
                          className="text-xs text-red-500 font-semibold hover:underline"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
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
