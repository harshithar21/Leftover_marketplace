import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const CATEGORIES = ['Meal', 'Snack', 'Dessert', 'Drink', 'Bread & Pastry', 'Mixed Box', 'Other'];
const DIETARY = ['Veg', 'Vegan', 'Non-Veg', 'Gluten-Free', 'Dairy-Free'];

export default function AddListing() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [form, setForm] = useState({
    title: '', description: '', category: 'Meal',
    originalPrice: '', discountedPrice: '', quantity: '',
    dietary: [], pickupDate: format(new Date(), 'yyyy-MM-dd'),
    pickupTimeStart: '20:00', pickupTimeEnd: '21:30', image: null,
  });

  const toggleDietary = (d) => {
    setForm((prev) => ({
      ...prev,
      dietary: prev.dietary.includes(d) ? prev.dietary.filter((x) => x !== d) : [...prev.dietary, d],
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, image: file });
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const discount = form.originalPrice && form.discountedPrice
    ? Math.round(((form.originalPrice - form.discountedPrice) / form.originalPrice) * 100)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(form.discountedPrice) >= Number(form.originalPrice)) {
      return toast.error('Discounted price must be lower than original price');
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('category', form.category);
      formData.append('originalPrice', form.originalPrice);
      formData.append('discountedPrice', form.discountedPrice);
      formData.append('quantity', form.quantity);
      formData.append('dietary', form.dietary.join(','));
      formData.append('pickupDate', form.pickupDate);
      formData.append('pickupTime[start]', form.pickupTimeStart);
      formData.append('pickupTime[end]', form.pickupTimeEnd);
      if (form.image) formData.append('image', form.image);

      const token = localStorage.getItem('token');
      await axios.post('/api/listings', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Listing created! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-cream">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">➕</div>
            <h1 className="font-display text-3xl font-bold text-ink">Add Food Listing</h1>
            <p className="text-muted mt-2">List your leftover food for customers nearby</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Image upload */}
            <div>
              <label className="block text-sm font-medium text-ink mb-2">Food Photo</label>
              <label className="block w-full cursor-pointer">
                <div className={`border-2 border-dashed rounded-2xl overflow-hidden transition-colors ${imagePreview ? 'border-brand-300' : 'border-gray-300 hover:border-brand-300'}`}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                  ) : (
                    <div className="h-36 flex flex-col items-center justify-center text-muted gap-2">
                      <span className="text-3xl">📷</span>
                      <span className="text-sm">Click to upload a photo of the food</span>
                      <span className="text-xs text-gray-400">JPG, PNG up to 5MB</span>
                    </div>
                  )}
                </div>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">Food Title *</label>
              <input type="text" required value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Butter Chicken + 2 Rotis"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">Description</label>
              <textarea value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What's included? Any details about portion size, freshness..."
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm bg-white"
                >
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Quantity Available *</label>
                <input type="number" required min="1" value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  placeholder="e.g. 5"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Original Price (₹) *</label>
                <input type="number" required min="1" value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  placeholder="e.g. 350"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  Discounted Price (₹) *
                  {discount > 0 && (
                    <span className="ml-2 text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full font-bold">
                      -{discount}% off!
                    </span>
                  )}
                </label>
                <input type="number" required min="1" value={form.discountedPrice}
                  onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
                  placeholder="e.g. 120"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Pickup Date *</label>
                <input type="date" required value={form.pickupDate}
                  onChange={(e) => setForm({ ...form, pickupDate: e.target.value })}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Pickup Window *</label>
                <div className="flex items-center gap-2">
                  <input type="time" value={form.pickupTimeStart}
                    onChange={(e) => setForm({ ...form, pickupTimeStart: e.target.value })}
                    className="flex-1 px-3 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm"
                  />
                  <span className="text-muted text-sm">to</span>
                  <input type="time" value={form.pickupTimeEnd}
                    onChange={(e) => setForm({ ...form, pickupTimeEnd: e.target.value })}
                    className="flex-1 px-3 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-400 focus:outline-none text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Dietary */}
            <div>
              <label className="block text-sm font-medium text-ink mb-2">Dietary Tags</label>
              <div className="flex flex-wrap gap-2">
                {DIETARY.map((d) => (
                  <button key={d} type="button" onClick={() => toggleDietary(d)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                      form.dietary.includes(d) ? 'bg-forest-500 text-white border-forest-500' : 'border-gray-200 text-ink hover:border-forest-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            {form.originalPrice && form.discountedPrice && (
              <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Preview</p>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-display font-bold text-ink">{form.title || 'Your Food Item'}</p>
                    <p className="text-xs text-muted">{form.category} · {form.quantity} portions</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-xl text-ink">₹{form.discountedPrice}</span>
                      <span className="text-sm text-muted line-through">₹{form.originalPrice}</span>
                    </div>
                    {discount > 0 && <span className="text-xs text-brand-600 font-bold">-{discount}% off</span>}
                  </div>
                </div>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-70 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
            >
              {loading ? (
                <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating...</>
              ) : '🍱 Post Listing →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
