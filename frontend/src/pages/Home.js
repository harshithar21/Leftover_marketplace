import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getListings } from '../hooks/useApi';
import FoodCard from '../components/FoodCard';

const STATS = [
  { value: '2,400+', label: 'Meals Saved', icon: '🍱' },
  { value: '180+', label: 'Restaurants', icon: '🍽️' },
  { value: '60%', label: 'Avg Discount', icon: '💸' },
  { value: '1.2T', label: 'CO₂ Reduced', icon: '🌱' },
];

const HOW_IT_WORKS = [
  { step: '01', icon: '🏪', title: 'Restaurants Upload', desc: 'Eateries list their unsold food at the end of day at deep discounts.' },
  { step: '02', icon: '📍', title: 'You Discover Nearby', desc: 'Browse real-time listings near you — filter by cuisine, price, or diet.' },
  { step: '03', icon: '🛒', title: 'Order & Pay Online', desc: 'Reserve your food in seconds before someone else grabs it.' },
  { step: '04', icon: '🚶', title: 'Pick Up & Enjoy', desc: 'Swing by the restaurant at the pickup time and use your code.' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getListings({ limit: 6 })
      .then(({ data }) => setFeatured(data.slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="overflow-hidden">
      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center pt-20 pb-16 bg-gradient-to-br from-orange-50 via-cream to-green-50">
        {/* Decorative blobs */}
        <div className="absolute top-20 right-0 w-96 h-96 bg-brand-200/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-0 w-80 h-80 bg-forest-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="animate-slide-up">
            {/* Live badge */}
            <div className="inline-flex items-center gap-2 bg-white border border-green-200 px-3 py-1.5 rounded-full text-sm font-medium text-forest-700 mb-6 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-forest-500 pulse-badge inline-block" />
              Live deals near you right now
            </div>

            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-ink leading-tight mb-6">
              Save Food.<br />
              <span className="gradient-text">Save Money.</span><br />
              Save Earth.
            </h1>

            <p className="text-lg text-muted leading-relaxed mb-8 max-w-md">
              Get restaurant-quality meals at up to <strong className="text-ink">70% off</strong> — food that would otherwise go to waste. Win for you, win for restaurants, win for the planet.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/browse" className="bg-brand-500 hover:bg-brand-600 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all shadow-lg hover:shadow-brand-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0">
                Browse Food Now →
              </Link>
              <Link to="/register" className="bg-white hover:bg-gray-50 text-ink font-bold px-8 py-4 rounded-2xl text-lg border-2 border-gray-200 transition-all hover:-translate-y-0.5">
                List Your Restaurant
              </Link>
            </div>

            {/* Mini stats */}
            <div className="flex flex-wrap gap-6 mt-10">
              {STATS.map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-display font-bold text-ink">{s.icon} {s.value}</div>
                  <div className="text-xs text-muted mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero visual — floating food cards */}
          <div className="relative hidden md:block">
            <div className="relative w-full h-[500px]">
              {/* Main card */}
              <div className="absolute top-8 left-4 w-64 bg-white rounded-3xl shadow-2xl overflow-hidden animate-float border border-gray-100">
                <img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=220&fit=crop" alt="" className="w-full h-36 object-cover" />
                <div className="p-4">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-display font-bold text-ink text-sm">Margherita Pizza</p>
                    <span className="bg-brand-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">-60%</span>
                  </div>
                  <p className="text-xs text-muted mb-2">Bella Italia · 0.4 km away</p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-lg text-ink">₹120</span>
                    <span className="text-xs text-muted line-through">₹300</span>
                  </div>
                </div>
              </div>

              {/* Second card */}
              <div className="absolute top-48 right-0 w-56 bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100" style={{animation:'float 3s 1.5s ease-in-out infinite'}}>
                <img src="https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=300&h=180&fit=crop" alt="" className="w-full h-28 object-cover" />
                <div className="p-3">
                  <p className="font-display font-bold text-ink text-sm">Pancake Stack 🥞</p>
                  <p className="text-xs text-muted">Brunch Box · 8:30–9:30 PM</p>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="font-bold text-base text-ink">₹80</span>
                    <span className="text-xs text-muted line-through">₹200</span>
                  </div>
                </div>
              </div>

              {/* Notification pop */}
              <div className="absolute bottom-16 left-8 bg-white rounded-2xl shadow-lg px-4 py-3 flex items-center gap-3 border border-green-100" style={{animation:'float 3s 0.8s ease-in-out infinite'}}>
                <div className="w-10 h-10 bg-forest-100 rounded-xl flex items-center justify-center text-xl">🎉</div>
                <div>
                  <p className="text-xs font-bold text-ink">Priya just saved</p>
                  <p className="text-xs text-muted">₹180 on a Thali box</p>
                </div>
              </div>

              {/* Eco badge */}
              <div className="absolute top-4 right-8 bg-forest-500 text-white rounded-2xl px-4 py-3 text-center shadow-lg" style={{animation:'float 3s 2s ease-in-out infinite'}}>
                <div className="text-2xl">🌱</div>
                <p className="text-xs font-bold mt-1">CO₂ Saved</p>
                <p className="text-lg font-display font-bold">1.2kg</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <span className="text-brand-500 font-semibold text-sm uppercase tracking-widest">Simple & Fast</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-ink mt-2">How it works</h2>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((item, i) => (
              <div key={i} className="text-center group">
                <div className="relative inline-block mb-4">
                  <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center text-3xl mx-auto group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-brand-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-ink mb-2">{item.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Listings ── */}
      <section className="py-20 bg-cream">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-brand-500 font-semibold text-sm uppercase tracking-widest">Fresh Deals</span>
              <h2 className="font-display text-4xl font-bold text-ink mt-1">Available Right Now</h2>
            </div>
            <Link to="/browse" className="text-brand-500 font-semibold text-sm hover:underline hidden md:block">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-72 animate-pulse" />
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {featured.map((listing) => (
                <FoodCard key={listing._id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🍽️</div>
              <p className="font-display text-2xl text-ink font-bold">No listings yet</p>
              <p className="text-muted mt-2 mb-6">Be the first restaurant to list your leftover food!</p>
              <Link to="/register" className="bg-brand-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-600 transition-colors">
                Register Your Restaurant
              </Link>
            </div>
          )}

          {featured.length > 0 && (
            <div className="text-center mt-10">
              <Link to="/browse" className="inline-block bg-ink text-white font-semibold px-8 py-3.5 rounded-2xl hover:bg-gray-800 transition-colors">
                See All Deals →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Impact section ── */}
      <section className="py-20 bg-ink text-white">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <span className="text-forest-400 font-semibold text-sm uppercase tracking-widest">Our Mission</span>
          <h2 className="font-display text-4xl md:text-5xl font-bold mt-2 mb-4">
            Food waste is a <span className="text-brand-400">crisis</span>.
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-12 leading-relaxed">
            India wastes <strong className="text-white">67 million tonnes</strong> of food every year. 
            Every meal you save with leftover is one less meal in a landfill.
          </p>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { icon: '🗑️', val: '1/3', sub: 'of all food produced globally is wasted' },
              { icon: '💨', val: '8-10%', sub: 'of global greenhouse gas comes from food waste' },
              { icon: '💰', val: '₹92,000 Cr', sub: 'worth of food wasted in India annually' },
            ].map((item) => (
              <div key={item.val} className="bg-white/5 border border-white/10 rounded-3xl p-8">
                <div className="text-4xl mb-3">{item.icon}</div>
                <div className="font-display text-3xl font-bold text-brand-400 mb-2">{item.val}</div>
                <p className="text-gray-400 text-sm">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-gradient-to-r from-brand-500 to-orange-400">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Ready to rescue some food? 🍱
          </h2>
          <p className="text-orange-100 text-lg mb-8">
            Join thousands of food lovers and hundreds of restaurants already on leftover.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/browse" className="bg-white text-brand-600 font-bold px-8 py-4 rounded-2xl text-lg hover:bg-orange-50 transition-colors shadow-xl">
              Find Food Near Me
            </Link>
            <Link to="/register" className="border-2 border-white text-white font-bold px-8 py-4 rounded-2xl text-lg hover:bg-white/10 transition-colors">
              List Your Restaurant
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink text-gray-400 py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍱</span>
            <span className="font-display text-white font-bold text-lg">left<span className="text-brand-400">over</span></span>
          </div>
          <p className="text-sm">Made with ❤️ to reduce food waste · © 2024 leftover</p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
