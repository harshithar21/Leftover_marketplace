import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.password, form.role);
      toast.success(`Welcome, ${user.name.split(' ')[0]}! 🎉`);
      navigate(user.role === 'restaurant' ? '/restaurant/setup' : '/browse');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-cream to-green-50 flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-md animate-slide-up">
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-brand-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg">🍱</div>
              <span className="font-display font-bold text-xl text-ink">left<span className="text-brand-500">over</span></span>
            </Link>
            <h1 className="font-display text-3xl font-bold text-ink">Join leftover</h1>
            <p className="text-muted mt-2">Start saving food and money today</p>
          </div>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { role: 'customer', icon: '🧑', label: 'I want to buy', sub: 'Find discounted meals' },
              { role: 'restaurant', icon: '🍽️', label: 'I\'m a restaurant', sub: 'Sell leftover food' },
            ].map((opt) => (
              <button
                key={opt.role}
                type="button"
                onClick={() => setForm({ ...form, role: opt.role })}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  form.role === opt.role
                    ? 'border-brand-500 bg-orange-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-2xl">{opt.icon}</span>
                <p className={`font-semibold text-sm mt-2 ${form.role === opt.role ? 'text-brand-600' : 'text-ink'}`}>{opt.label}</p>
                <p className="text-xs text-muted">{opt.sub}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">Full Name</label>
              <input
                type="text" required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">Email</label>
              <input
                type="email" required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">Password</label>
              <input
                type="password" required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 characters"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none transition-colors text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-70 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg hover:shadow-brand-200 hover:shadow-xl mt-2 flex items-center justify-center gap-2"
            >
              {loading ? (
                <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating account...</>
              ) : `Create ${form.role === 'restaurant' ? 'Restaurant' : ''} Account →`}
            </button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-500 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
