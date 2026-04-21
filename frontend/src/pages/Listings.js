import React, { useState, useEffect, useCallback } from 'react';
import { getListings } from '../hooks/useApi';
import FoodCard from '../components/FoodCard';

const CATEGORIES = ['All', 'Meal', 'Snack', 'Dessert', 'Drink', 'Bread & Pastry', 'Mixed Box'];
const DIETARY = ['Veg', 'Vegan', 'Non-Veg', 'Gluten-Free', 'Dairy-Free'];
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Price: Low → High', value: 'price_asc' },
  { label: 'Price: High → Low', value: 'price_desc' },
  { label: 'Best Discount', value: 'discount' },
];

export default function Listings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [dietary, setDietary] = useState([]);
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (dietary.length) params.dietary = dietary.join(',');
      if (maxPrice) params.maxPrice = maxPrice;

      const { data } = await getListings(params);

      // Sort client-side
      let sorted = [...data];
      if (sort === 'price_asc') sorted.sort((a, b) => a.discountedPrice - b.discountedPrice);
      else if (sort === 'price_desc') sorted.sort((a, b) => b.discountedPrice - a.discountedPrice);
      else if (sort === 'discount') sorted.sort((a, b) => {
        const dA = (a.originalPrice - a.discountedPrice) / a.originalPrice;
        const dB = (b.originalPrice - b.discountedPrice) / b.originalPrice;
        return dB - dA;
      });

      setListings(sorted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, dietary, maxPrice, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchListings, 300);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const toggleDietary = (d) => {
    setDietary((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setDietary([]);
    setMaxPrice('');
    setSort('newest');
  };

  const hasFilters = category !== 'All' || dietary.length || maxPrice || search;

  return (
    <div className="pt-20 min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          {/* Search bar + filter toggle */}
          <div className="flex gap-3 items-center">
            <div className="flex-1 relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg">🔍</span>
              <input
                type="text"
                placeholder="Search for food, restaurants..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-brand-400 focus:outline-none text-sm bg-gray-50 focus:bg-white transition-colors"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="hidden sm:block py-3 px-3 rounded-xl border-2 border-gray-200 focus:border-brand-400 focus:outline-none text-sm bg-gray-50 cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 py-3 px-4 rounded-xl border-2 text-sm font-semibold transition-colors ${
                showFilters || hasFilters
                  ? 'border-brand-500 bg-brand-50 text-brand-600'
                  : 'border-gray-200 bg-gray-50 text-ink hover:border-gray-300'
              }`}
            >
              ⚙️ Filters
              {hasFilters && <span className="w-2 h-2 rounded-full bg-brand-500" />}
            </button>
          </div>

          {/* Category chips */}
          <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  category === cat
                    ? 'bg-brand-500 text-white shadow-md'
                    : 'bg-white border border-gray-200 text-ink hover:border-brand-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Expanded filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-6 animate-slide-up">
              <div>
                <p className="text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Dietary</p>
                <div className="flex flex-wrap gap-2">
                  {DIETARY.map((d) => (
                    <button
                      key={d}
                      onClick={() => toggleDietary(d)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        dietary.includes(d)
                          ? 'bg-forest-500 text-white border-forest-500'
                          : 'border-gray-200 text-ink hover:border-forest-300'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted mb-2 uppercase tracking-wide">Max Price (₹)</p>
                <input
                  type="number"
                  placeholder="e.g. 200"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-28 px-3 py-1.5 border-2 border-gray-200 rounded-lg text-sm focus:border-brand-400 focus:outline-none"
                />
              </div>

              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-red-500 font-medium hover:underline self-end"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted">
            {loading ? 'Searching...' : `${listings.length} deal${listings.length !== 1 ? 's' : ''} found`}
          </p>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : listings.length > 0 ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {listings.map((listing) => (
              <FoodCard key={listing._id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-7xl mb-4">🔍</div>
            <h3 className="font-display text-2xl font-bold text-ink mb-2">No deals found</h3>
            <p className="text-muted mb-6">Try adjusting your filters or check back later for fresh listings.</p>
            <button onClick={clearFilters} className="bg-brand-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-600 transition-colors">
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
