import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRestaurant, getMyRestaurant, updateRestaurant } from '../hooks/useApi';
import toast from 'react-hot-toast';

const CUISINES = ['Indian', 'Chinese', 'Italian', 'Mexican', 'American', 'Japanese', 'Thai', 'Mediterranean', 'Street Food', 'Bakery', 'Cafe', 'Other'];

export default function RestaurantSetup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', cuisine: 'Indian', address: '',
    phone: '', operatingHours: { open: '09:00', close: '22:00' },
  });

  useEffect(() => {
    getMyRestaurant()
      .then(({ data }) => {
        setIsEdit(true);
        setForm({
          name: data.name || '',
          description: data.description || '',
          cuisine: data.cuisine || 'Indian',
          address: data.address || '',
          phone: data.phone || '',
          operatingHours: data.operatingHours || { open: '09:00', close: '22:00' },
        });
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await updateRestaurant(form);
        toast.success('Restaurant profile updated!');
      } else {
        await createRestaurant(form);
        toast.success('Restaurant created! Now add your first listing 🎉');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-cream">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🍽️</div>
            <h1 className="font-display text-3xl font-bold text-ink">
              {isEdit ? 'Edit Restaurant Profile' : 'Set Up Your Restaurant'}
            </h1>
            <p className="text-muted mt-2">Tell customers about your place</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-ink mb-1.5">Restaurant Name *</label>
                <input type="text" required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Spice Garden"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Cuisine Type</label>
                <select value={form.cuisine} onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm transition-colors bg-white"
                >
                  {CUISINES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Phone Number</label>
                <input type="tel" value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-ink mb-1.5">Address *</label>
                <input type="text" required value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="123 Food Street, Bengaluru, Karnataka"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-ink mb-1.5">Description</label>
                <textarea value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Tell customers a bit about your restaurant, specialties..."
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm transition-colors resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Opening Time</label>
                <input type="time" value={form.operatingHours.open}
                  onChange={(e) => setForm({ ...form, operatingHours: { ...form.operatingHours, open: e.target.value } })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Closing Time</label>
                <input type="time" value={form.operatingHours.close}
                  onChange={(e) => setForm({ ...form, operatingHours: { ...form.operatingHours, close: e.target.value } })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm transition-colors"
                />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-70 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
              ) : isEdit ? 'Update Profile →' : 'Create Restaurant →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
