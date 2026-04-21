import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const CATEGORY_EMOJI = {
  'Meal': '🍛',
  'Snack': '🥨',
  'Dessert': '🍰',
  'Drink': '🧃',
  'Bread & Pastry': '🥐',
  'Mixed Box': '📦',
  'Other': '🍽️',
};

const DIETARY_COLORS = {
  'Veg': 'bg-green-100 text-green-700',
  'Vegan': 'bg-emerald-100 text-emerald-700',
  'Non-Veg': 'bg-red-100 text-red-700',
  'Gluten-Free': 'bg-yellow-100 text-yellow-700',
  'Dairy-Free': 'bg-blue-100 text-blue-700',
};

export default function FoodCard({ listing }) {
  const discount = Math.round(
    ((listing.originalPrice - listing.discountedPrice) / listing.originalPrice) * 100
  );

  const isUrgent = listing.quantityAvailable <= 2;
  const imgSrc = listing.image
    ? `http://localhost:5000${listing.image}`
    : `https://source.unsplash.com/400x300/?food,${listing.category?.toLowerCase()}`;

  return (
    <Link to={`/listing/${listing._id}`} className="block">
      <div className="food-card bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm cursor-pointer">
        {/* Image */}
        <div className="relative overflow-hidden h-48">
          <img
            src={imgSrc}
            alt={listing.title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop';
            }}
          />

          {/* Discount badge */}
          <div className="absolute top-3 left-3 bg-brand-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
            -{discount}% OFF
          </div>

          {/* Category */}
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-xs font-medium px-2.5 py-1 rounded-full shadow">
            {CATEGORY_EMOJI[listing.category] || '🍽️'} {listing.category}
          </div>

          {/* Urgency badge */}
          {isUrgent && (
            <div className="absolute bottom-3 left-3 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full pulse-badge flex items-center gap-1">
              🔥 Only {listing.quantityAvailable} left!
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Restaurant name */}
          <p className="text-xs text-muted font-medium mb-1 flex items-center gap-1">
            {listing.restaurant?.logo ? (
              <img src={`http://localhost:5000${listing.restaurant.logo}`} className="w-4 h-4 rounded-full object-cover" alt="" />
            ) : '🍽️'}
            {listing.restaurant?.name || 'Restaurant'}
          </p>

          {/* Title */}
          <h3 className="font-display font-semibold text-ink text-base mb-2 line-clamp-1">
            {listing.title}
          </h3>

          {/* Dietary tags */}
          {listing.dietary?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {listing.dietary.slice(0, 3).map((d) => (
                <span key={d} className={`text-xs px-2 py-0.5 rounded-full font-medium ${DIETARY_COLORS[d] || 'bg-gray-100 text-gray-600'}`}>
                  {d}
                </span>
              ))}
            </div>
          )}

          {/* Price row */}
          <div className="flex items-end justify-between mt-auto">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-display font-bold text-ink">
                  ₹{listing.discountedPrice}
                </span>
                <span className="text-sm text-muted line-through">₹{listing.originalPrice}</span>
              </div>
              <p className="text-xs text-muted mt-0.5">
                🕐 {listing.pickupTime?.start} – {listing.pickupTime?.end}
              </p>
            </div>

            <div className="flex items-center gap-1 text-xs text-muted bg-gray-50 px-2.5 py-1.5 rounded-xl">
              <span>📦</span>
              <span>{listing.quantityAvailable} avail</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
