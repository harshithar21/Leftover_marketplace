import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Listings from './pages/Listings';
import ListingDetail from './pages/ListingDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import RestaurantSetup from './pages/RestaurantSetup';
import AddListing from './pages/AddListing';
import MyOrders from './pages/MyOrders';
import RestaurantOrders from './pages/RestaurantOrders';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
};

const Spinner = () => (
  <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
);

function AppRoutes() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Listings />} />
        <Route path="/listing/:id" element={<ListingDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer routes */}
        <Route path="/my-orders" element={
          <ProtectedRoute role="customer"><MyOrders /></ProtectedRoute>
        } />

        {/* Restaurant routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute role="restaurant"><Dashboard /></ProtectedRoute>
        } />
        <Route path="/restaurant/setup" element={
          <ProtectedRoute role="restaurant"><RestaurantSetup /></ProtectedRoute>
        } />
        <Route path="/restaurant/add-listing" element={
          <ProtectedRoute role="restaurant"><AddListing /></ProtectedRoute>
        } />
        <Route path="/restaurant/orders" element={
          <ProtectedRoute role="restaurant"><RestaurantOrders /></ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          style: { fontFamily: 'DM Sans', borderRadius: '12px', background: '#0d0d0d', color: '#fff' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
