import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getListing, placeOrder } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);
  const [ordered, setOrdered] = useState(null);

  useEffect(() => {
    getListing(id)
      .then(({ data }) => setListing(data))
      .catch(() => toast.error('Listing not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleOrder = async () => {
    if (!user) return navigate('/login');
    if (user.role !== 'customer') return toast.error('Only customers can place orders');

    setOrdering(true);
    try {
      const { data } = await placeOrder({ listingId: listing._id, quantity });
      setOrdered(data);
      toast.success('🎉 Order placed! Show pickup code at restaurant.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setOrdering(false);
    }
  };

  const discount = listing
    ? Math.round(((listing.originalPrice - listing.discountedPrice) / listing.originalPrice) * 100)
    : 0;

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-cream flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="pt-20 min-h-screen bg-cream flex items-center justify-center text-center">
        <div>
          <div className="text-6xl mb-4">😕</div>
          <h2 className="font-display text-2xl font-bold">Listing not found</h2>
          <Link to="/browse" className="mt-4 inline-block text-brand-500 font-semibold">← Back to browse</Link>
        </div>
      </div>
    );
  }

  const imgSrc = listing.image
    ? `http://localhost:5000${listing.image}`
    : 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=500&fit=crop';

  return (
    <div className="pt-20 min-h-screen bg-cream">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <Link to="/browse" className="text-sm text-muted hover:text-brand-500 transition-colors mb-6 inline-flex items-center gap-1">
          ← Back to listings
        </Link>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Left: Image + details */}
          <div>
            <div className="relative rounded-3xl overflow-hidden shadow-xl mb-6">
              <img src={imgSrc} alt={listing.title} className="w-full h-80 object-cover"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=500&fit=crop'; }}
              />
              <div className="absolute top-4 left-4 bg-brand-500 text-white text-sm font-bold px-3 py-1.5 rounded-full shadow">
                -{discount}% OFF
              </div>
              <div className={`absolute top-4 right-4 text-xs font-bold px-3 py-1.5 rounded-full ${
                listing.status === 'active' ? 'bg-forest-500 text-white' : 'bg-red-500 text-white'
              }`}>
                {listing.status === 'active' ? '✓ Available' : listing.status}
              </div>
            </div>

            {/* Restaurant card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <h3 className="font-display font-semibold text-ink mb-3">About the Restaurant</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-brand-100 rounded-xl flex items-center justify-center text-2xl">🍽️</div>
                <div>
                  <p className="font-semibold text-ink">{listing.restaurant?.name}</p>
                  <p className="text-xs text-muted">{listing.restaurant?.cuisine || 'Restaurant'}</p>
                  {listing.restaurant?.rating > 0 && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-yellow-400 text-xs">{'★'.repeat(Math.round(listing.restaurant.rating))}</span>
                      <span className="text-xs text-muted">{listing.restaurant.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </div>
              {listing.restaurant?.address && (
                <p className="text-sm text-muted mt-3 flex items-start gap-2">
                  <span>📍</span> {listing.restaurant.address}
                </p>
              )}
            </div>
          </div>

          {/* Right: Order panel */}
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              <span className="bg-orange-100 text-brand-700 text-xs font-semibold px-3 py-1 rounded-full">
                {listing.category}
              </span>
              {listing.dietary?.map((d) => (
                <span key={d} className="bg-green-50 text-forest-700 text-xs font-medium px-3 py-1 rounded-full border border-green-200">
                  {d}
                </span>
              ))}
            </div>

            <h1 className="font-display text-3xl font-bold text-ink mb-2">{listing.title}</h1>
            {listing.description && (
              <p className="text-muted leading-relaxed mb-4">{listing.description}</p>
            )}

            {/* Price */}
            <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-5 mb-5 border border-orange-100">
              <div className="flex items-baseline gap-3 mb-1">
                <span className="font-display text-4xl font-bold text-ink">₹{listing.discountedPrice}</span>
                <span className="text-xl text-muted line-through">₹{listing.originalPrice}</span>
                <span className="bg-brand-500 text-white text-sm font-bold px-2.5 py-0.5 rounded-full">
                  -{discount}%
                </span>
              </div>
              <p className="text-sm text-green-600 font-semibold">
                💰 You save ₹{listing.originalPrice - listing.discountedPrice} per item
              </p>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="bg-white rounded-xl p-3 border border-gray-100">
                <p className="text-xs text-muted mb-1">Pickup Time</p>
                <p className="font-semibold text-ink text-sm">
                  🕐 {listing.pickupTime?.start} – {listing.pickupTime?.end}
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-100">
                <p className="text-xs text-muted mb-1">Pickup Date</p>
                <p className="font-semibold text-ink text-sm">
                  📅 {listing.pickupDate ? format(new Date(listing.pickupDate), 'dd MMM yyyy') : 'Today'}
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-100">
                <p className="text-xs text-muted mb-1">Available</p>
                <p className={`font-semibold text-sm ${listing.quantityAvailable <= 2 ? 'text-red-500' : 'text-ink'}`}>
                  📦 {listing.quantityAvailable} portions
                  {listing.quantityAvailable <= 2 && ' 🔥'}
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-100">
                <p className="text-xs text-muted mb-1">Status</p>
                <p className={`font-semibold text-sm ${listing.status === 'active' ? 'text-forest-600' : 'text-red-500'}`}>
                  {listing.status === 'active' ? '✅ Available' : '❌ ' + listing.status}
                </p>
              </div>
            </div>

            {/* Order section */}
            {ordered ? (
              <div className="bg-forest-50 border-2 border-forest-200 rounded-2xl p-6 text-center animate-bounce-in">
                <div className="text-5xl mb-3">🎉</div>
                <h3 className="font-display text-xl font-bold text-forest-700 mb-2">Order Confirmed!</h3>
                <p className="text-forest-600 text-sm mb-4">Show this code at the restaurant</p>
                <div className="bg-white border-2 border-dashed border-forest-400 rounded-xl p-4 mb-4">
                  <p className="text-xs text-muted mb-1">Your Pickup Code</p>
                  <p className="font-display text-4xl font-bold text-ink tracking-widest">{ordered.pickupCode}</p>
                </div>
                <p className="text-xs text-muted">Total paid: <strong className="text-ink">₹{ordered.totalPrice}</strong></p>
                <Link to="/my-orders" className="mt-4 inline-block text-brand-500 font-semibold text-sm hover:underline">
                  View all orders →
                </Link>
              </div>
            ) : listing.status === 'active' && listing.quantityAvailable > 0 ? (
              <div>
                {/* Quantity picker */}
                <div className="flex items-center gap-4 mb-5">
                  <p className="font-medium text-ink">Quantity:</p>
                  <div className="flex items-center gap-3 bg-white border-2 border-gray-200 rounded-xl p-1">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-ink hover:bg-gray-100 transition-colors"
                    >
                      −
                    </button>
                    <span className="font-display font-bold text-xl w-8 text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(listing.quantityAvailable, q + 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-ink hover:bg-gray-100 transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-sm text-muted">
                    Total: <strong className="text-ink text-base">₹{(listing.discountedPrice * quantity).toFixed(0)}</strong>
                  </p>
                </div>

                <button
                  onClick={handleOrder}
                  disabled={ordering}
                  className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-70 text-white font-bold py-4 rounded-2xl text-lg transition-all shadow-lg hover:shadow-brand-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
                >
                  {ordering ? (
                    <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Placing Order...</>
                  ) : (
                    <>🛒 Order Now — ₹{(listing.discountedPrice * quantity).toFixed(0)}</>
                  )}
                </button>

                {!user && (
                  <p className="text-center text-sm text-muted mt-3">
                    <Link to="/login" className="text-brand-500 font-semibold hover:underline">Sign in</Link> to place an order
                  </p>
                )}
              </div>
            ) : (
              <div className="bg-gray-100 rounded-2xl p-6 text-center">
                <div className="text-4xl mb-2">😔</div>
                <p className="font-display font-bold text-ink">
                  {listing.quantityAvailable === 0 ? 'Sold Out!' : 'Not Available'}
                </p>
                <p className="text-sm text-muted mt-1">Check back tomorrow for fresh deals</p>
                <Link to="/browse" className="mt-4 inline-block bg-ink text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-gray-800 transition-colors">
                  Browse More
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
