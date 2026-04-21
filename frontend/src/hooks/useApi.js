import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// LISTINGS
export const getListings = (params) => api.get('/listings', { params });
export const getListing = (id) => api.get(`/listings/${id}`);
export const createListing = (data) => api.post('/listings', data);
export const updateListing = (id, data) => api.patch(`/listings/${id}`, data);
export const deleteListing = (id) => api.delete(`/listings/${id}`);

// ORDERS
export const placeOrder = (data) => api.post('/orders', data);
export const getMyOrders = () => api.get('/orders/my-orders');
export const getRestaurantOrders = () => api.get('/orders/restaurant-orders');
export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
export const cancelOrder = (id) => api.patch(`/orders/${id}/cancel`);

// RESTAURANTS
export const getRestaurants = () => api.get('/restaurants');
export const getRestaurant = (id) => api.get(`/restaurants/${id}`);
export const getMyRestaurant = () => api.get('/restaurants/me/profile');
export const createRestaurant = (data) => api.post('/restaurants', data);
export const updateRestaurant = (data) => api.patch('/restaurants/me/profile', data);

export default api;
