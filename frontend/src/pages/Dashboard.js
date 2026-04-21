import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getListings, getMyRestaurant, deleteListing, updateListing } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_COLORS = {
  active: 'bg-green-100 text-green-700',
  'sold-out': 'bg-red-100 text-red-600',
  expired: 'bg-gray-100 text-gray-500',
  cancelled: 'bg-red-100 text-red-600',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  useEffect(() => {
    const load = async () => {
      try {
        const [restRes] = await Promise.all([getMyRestaurant()]);
        setRestaurant(restRes.data);

        // Fetch all listings for this restaurant
        const { data: allListings } = await getListings({});
        // Filter to this restaurant's listings (all statuses)
        setListings(allListings);
      } catch (err) {
        if (err.response?.status === 404) {
          // No restaurant profile yet
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await deleteListing(id);
      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success('Listing deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateListing(id, { status });
      setListings((prev) => prev.map((l) => l._id === id ? { ...l, status } : l));
      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error('Failed to update');
    }
  };

  const myListings = listings.filter((l) => l.restaurant?._id === restaurant?._id || l.restaurant === restaurant?._id);
  const activeListings = myListings.filter((l) => l.status === 'active');
  const soldOut = myListings.filter((l) => l.status === 'sold-out');
  const totalSaved = soldOut.reduce((acc, l) => acc + (l.quantity - l.quantityAvailable), 0);

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-cream flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="pt-20 min-h-screen bg-cream flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-7xl mb-4">🍽️</div>
          <h2 className="font-display text-3xl font-bold text-ink mb-3">Set up your restaurant</h2>
          <p className="text-muted mb-6">Create your restaurant profile before adding listings.</p>
          <Link to="/restaurant/setup" className="bg-brand-500 text-white px-8 py-4 rounded-2xl font-bold hover:bg-brand-600 transition-colors shadow-lg">
            Create Restaurant Profile →
          </Link>
        </div>
      </div>
    );
  }

  const filteredListings = myListings.filter((l) =>
    tab === 'all' ? true : tab === 'active' ? l.status === 'active' : l.status !== 'active'
  );

  return (
    <div className="pt-20 min-h-screen bg-cream">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-ink">Dashboard</h1>
            <p className="text-muted mt-1">Welcome back, {user?.name.split(' ')[0]}! 👋</p>
          </div>
          <Link
            to="/restaurant/add-listing"
            className="bg-brand-500 hover:bg-brand-600 text-white font-bold px-6 py-3 rounded-2xl transition-colors shadow-lg flex items-center gap-2 self-start"
          >
            + Add Food Listing
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: '🟢', label: 'Active Listings', value: activeListings.length, color: 'bg-green-50 border-green-100' },
            { icon: '📦', label: 'Total Listed', value: myListings.length, color: 'bg-blue-50 border-blue-100' },
            { icon: '🍱', label: 'Portions Sold', value: totalSaved, color: 'bg-orange-50 border-orange-100' },
            { icon: '💰', label: 'Revenue (est.)', value: `₹${soldOut.reduce((a, l) => a + l.discountedPrice * (l.quantity - l.quantityAvailable), 0)}`, color: 'bg-purple-50 border-purple-100' },
          ].map((stat) => (
            <div key={stat.label} className={`${stat.color} border rounded-2xl p-5`}>
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="font-display text-2xl font-bold text-ink">{stat.value}</div>
              <div className="text-xs text-muted mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Restaurant card */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-brand-100 rounded-2xl flex items-center justify-center text-3xl">🍽️</div>
            <div>
              <h2 className="font-display font-bold text-xl text-ink">{restaurant.name}</h2>
              <p className="text-sm text-muted">{restaurant.cuisine} · {restaurant.address}</p>
            </div>
          </div>
          <Link to="/restaurant/setup" className="text-sm text-brand-500 font-semibold hover:underline">
            Edit Profile
          </Link>
        </div>

        {/* Listings */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-ink">Your Listings</h2>
            <div className="flex gap-2">
              {['active', 'inactive', 'all'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    tab === t ? 'bg-ink text-white' : 'bg-white border border-gray-200 text-muted hover:border-gray-300'
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {filteredListings.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
              <div className="text-5xl mb-3">🍽️</div>
              <p className="font-display text-xl font-bold text-ink mb-2">No listings yet</p>
              <p className="text-muted mb-5">Add your first food listing to start selling</p>
              <Link to="/restaurant/add-listing" className="bg-brand-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-600 transition-colors">
                Add First Listing
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredListings.map((listing) => (
                <div key={listing._id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4">
                  <img
                    src={listing.image ? `http://localhost:5000${listing.image}` : 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=80&h=80&fit=crop'}
                    alt=""
                    className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=80&h=80&fit=crop'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-ink text-sm truncate">{listing.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[listing.status] || 'bg-gray-100 text-gray-600'}`}>
                        {listing.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      ₹{listing.discountedPrice} · {listing.quantityAvailable}/{listing.quantity} left · 
                      {listing.pickupTime?.start}–{listing.pickupTime?.end}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {listing.status === 'active' && (
                      <button
                        onClick={() => handleStatusChange(listing._id, 'cancelled')}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                    {listing.status === 'cancelled' && (
                      <button
                        onClick={() => handleStatusChange(listing._id, 'active')}
                        className="text-xs text-green-600 hover:underline"
                      >
                        Reactivate
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(listing._id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-400 hover:text-red-500 transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
