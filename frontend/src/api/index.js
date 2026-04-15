// api/index.js - All API calls to Django backend
import axios from 'axios';

const BASE_URL = '/api';

const api = axios.create({ baseURL: BASE_URL });

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Metal Rates
export const getMetalRates = () => api.get('/metal-rates/');

// Categories
export const getCategories = () => api.get('/categories/');

// Products
export const getProducts = (params = {}) => api.get('/products/', { params });
export const getProductDetail = (id) => api.get(`/products/${id}/`);

// Auth
export const loginUser = ({ email, password }) =>
  api.post('/auth/login/', { username: email, password });

export const registerUser = ({ email, password, first_name, last_name }) =>
  api.post('/auth/register/', {
    username: email,
    email,
    password,
    first_name: first_name || '',
    last_name: last_name || '',
  });

export const getUserProfile = () => api.get('/auth/profile/');

// Wishlist
export const getWishlist = () => api.get('/wishlist/');
export const addToWishlist = (product_id) => api.post('/wishlist/add/', { product_id });
export const removeFromWishlist = (product_id) =>
  api.delete('/wishlist/remove/', { data: { product_id } });
export const moveWishlistItemToCart = (product_id) =>
  api.post('/cart/add-from-wishlist/', { product_id });

// Coupon
export const applyCoupon = (code, order_amount) =>
  api.post('/apply-coupon/', { code, order_amount });

// Orders
export const getOrders = () => api.get('/orders/');
export const getOrderDetail = (id) => api.get(`/orders/${id}/`);
export const createOrder = (data) => api.post('/orders/', data);
export const cancelOrder = (id) => api.post(`/orders/${id}/cancel/`);

// Payment
export const createRazorpayOrder = (orderId) =>
  api.post('/payment/create/', { order_id: orderId });
export const verifyPayment = (data) => api.post('/payment/verify/', data);

// Newsletter
export const subscribeNewsletter = (email) => api.post('/subscribe/', { email });

export default api;
