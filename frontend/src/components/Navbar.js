import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Logged out!');
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg group-hover:scale-110 transition-transform">
            🍱
          </div>
          <span className="font-display font-800 text-xl text-ink">
            left<span className="text-brand-500">over</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/browse"
            className={`font-medium text-sm transition-colors ${isActive('/browse') ? 'text-brand-500' : 'text-ink hover:text-brand-500'}`}
          >
            Browse Food
          </Link>

          {user?.role === 'restaurant' && (
            <>
              <Link to="/dashboard" className={`font-medium text-sm transition-colors ${isActive('/dashboard') ? 'text-brand-500' : 'text-ink hover:text-brand-500'}`}>
                Dashboard
              </Link>
              <Link to="/restaurant/orders" className={`font-medium text-sm transition-colors ${isActive('/restaurant/orders') ? 'text-brand-500' : 'text-ink hover:text-brand-500'}`}>
                Orders
              </Link>
            </>
          )}

          {user?.role === 'customer' && (
            <Link to="/my-orders" className={`font-medium text-sm transition-colors ${isActive('/my-orders') ? 'text-brand-500' : 'text-ink hover:text-brand-500'}`}>
              My Orders
            </Link>
          )}
        </div>

        {/* Auth buttons */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-xl">
                <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                  {user.name[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium text-ink">{user.name.split(' ')[0]}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  user.role === 'restaurant' ? 'bg-brand-100 text-brand-700' : 'bg-forest-100 text-forest-700'
                }`}>
                  {user.role === 'restaurant' ? '🍽️ Restaurant' : '🧑 Customer'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-muted hover:text-red-500 transition-colors px-3 py-2"
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-ink hover:text-brand-500 transition-colors px-4 py-2">
                Sign In
              </Link>
              <Link to="/register" className="bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-md hover:shadow-brand-200 hover:shadow-lg">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden w-9 h-9 flex flex-col justify-center items-center gap-1.5"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className={`block w-5 h-0.5 bg-ink transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-5 h-0.5 bg-ink transition-all ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-0.5 bg-ink transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 flex flex-col gap-3 animate-slide-up">
          <Link to="/browse" onClick={() => setMenuOpen(false)} className="font-medium text-ink py-2">Browse Food</Link>
          {user?.role === 'restaurant' && <>
            <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="font-medium text-ink py-2">Dashboard</Link>
            <Link to="/restaurant/orders" onClick={() => setMenuOpen(false)} className="font-medium text-ink py-2">Orders</Link>
          </>}
          {user?.role === 'customer' && <Link to="/my-orders" onClick={() => setMenuOpen(false)} className="font-medium text-ink py-2">My Orders</Link>}
          {user ? (
            <button onClick={handleLogout} className="text-left font-medium text-red-500 py-2">Logout</button>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="flex-1 text-center border-2 border-ink text-ink font-semibold py-2.5 rounded-xl">Sign In</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="flex-1 text-center bg-brand-500 text-white font-semibold py-2.5 rounded-xl">Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
