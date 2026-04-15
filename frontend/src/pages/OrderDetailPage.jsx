import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Package, ArrowLeft, Clock, CheckCircle, Truck, X, Phone, MessageCircle, Star, Copy, Check } from 'lucide-react';
import { getOrderDetail } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_STYLES = {
  pending: { color: 'text-amber-600 bg-amber-50 border-amber-200', icon: <Clock size={14} />, label: 'Pending', step: 1 },
  confirmed: { color: 'text-blue-600 bg-blue-50 border-blue-200', icon: <CheckCircle size={14} />, label: 'Confirmed', step: 2 },
  shipped: { color: 'text-violet-600 bg-violet-50 border-violet-200', icon: <Truck size={14} />, label: 'Shipped', step: 3 },
  delivered: { color: 'text-green-600 bg-green-50 border-green-200', icon: <CheckCircle size={14} />, label: 'Delivered', step: 4 },
  cancelled: { color: 'text-red-600 bg-red-50 border-red-200', icon: <X size={14} />, label: 'Cancelled', step: 0 },
};

const STATUS_TIMELINE = [
  { status: 'pending', label: 'Order Placed' },
  { status: 'confirmed', label: 'Order Confirmed' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'delivered', label: 'Delivered' },
];

const PLACEHOLDER = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=80&h=80&fit=crop&q=80';

export default function OrderDetailPage() {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [ratings, setRatings] = useState({});

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    
    getOrderDetail(id)
      .then((r) => {
        setOrder(r.data);
        setError('');
      })
      .catch((err) => {
        setError('Order not found');
        setOrder(null);
      })
      .finally(() => setLoading(false));
  }, [user, id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    
    setCancelling(true);
    setError('');
    
    try {
      const response = await fetch(`/api/orders/${id}/cancel/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrder(prev => ({ ...prev, status: 'cancelled' }));
        alert('Order cancelled successfully');
        setTimeout(() => navigate('/orders'), 1500);
      } else {
        const errData = await response.json();
        setError(errData.error || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      setError('Error cancelling order');
    } finally {
      setCancelling(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Package size={40} className="text-gray-300 mx-auto mb-4" />
        <h2 className="font-display text-2xl text-gray-700 mb-3">Sign in to view your order</h2>
        <Link to="/login" className="btn-primary inline-block">Sign In</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-4 animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!order || error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Package size={40} className="text-gray-300 mx-auto mb-4" />
        <h2 className="font-display text-2xl text-gray-700 mb-2">Order not found</h2>
        <p className="text-sm text-gray-500 mb-6">{error}</p>
        <Link to="/orders" className="btn-primary inline-block">View All Orders</Link>
      </div>
    );
  }

  const status = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
  const orderDate = new Date(order.created_at).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handleCopyTracking = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRating = (itemId, rating) => {
    setRatings(prev => ({ ...prev, [itemId]: rating }));
  };

  const getReturnDeadline = () => {
    const deliveryDate = new Date(order.updated_at);
    const returnDate = new Date(deliveryDate);
    returnDate.setDate(returnDate.getDate() + 30);
    return returnDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const isReturnable = order.status === 'delivered';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-7">
        <Link to="/" className="hover:text-violet-700">Home</Link>
        <span>/</span>
        <Link to="/orders" className="hover:text-violet-700">My Orders</Link>
        <span>/</span>
        <span className="text-gray-700">Order #{order.id}</span>
      </nav>

      {/* Back button and title */}
      <div className="mb-7 flex items-center justify-between">
        <Link to="/orders" className="flex items-center gap-2 text-sm text-gray-600 hover:text-violet-700 font-medium transition-colors">
          <ArrowLeft size={16} /> Back to Orders
        </Link>
        <button
          onClick={() => handleCopyTracking(order.id)}
          className="flex items-center gap-2 text-xs px-3 py-2 border border-gray-200 rounded-sm hover:bg-gray-50 text-gray-600 transition-colors"
        >
          {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy Order ID'}
        </button>
      </div>

      {/* Tracking Info Section */}
      {order.shipping_phone && (
        <div className="border border-gray-100 rounded-sm shadow-card p-6 mb-6 bg-blue-50 border-blue-100">
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-600 text-xs mb-1">Order can be tracked by</p>
              <p className="font-semibold text-gray-900">{order.shipping_phone}</p>
            </div>
            <div>
              <p className="text-gray-600 text-xs mb-1">Tracking Link</p>
              <p className="text-blue-600 text-xs">Shared via SMS</p>
            </div>
            <div>
              <p className="text-gray-600 text-xs mb-1">Manage Access</p>
              <button className="text-blue-600 hover:underline text-xs font-medium">Update details →</button>
            </div>
          </div>
        </div>
      )}

      {/* Order Status Timeline */}
      <div className="border border-gray-100 rounded-sm shadow-card p-6 mb-6">
        <h3 className="font-semibold text-gray-800 text-sm mb-6">Order Status Timeline</h3>
        <div className="space-y-4">
          {STATUS_TIMELINE.map((timelineItem, idx) => {
            const isActive = STATUS_STYLES[order.status]?.step >= STATUS_STYLES[timelineItem.status]?.step;
            const isCurrent = order.status === timelineItem.status;
            
            return (
              <div key={timelineItem.status} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {isActive ? <CheckCircle size={16} /> : idx + 1}
                  </div>
                  {idx < STATUS_TIMELINE.length - 1 && (
                    <div className={`w-0.5 h-12 ${isActive ? 'bg-green-200' : 'bg-gray-200'}`}></div>
                  )}
                </div>
                <div className="pb-4">
                  <p className={`font-medium text-sm ${isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                    {timelineItem.label}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {isCurrent ? 'In progress' : isActive ? orderDate : 'Pending'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main content - Top card with order info */}
      <div className="border border-gray-100 rounded-sm shadow-card p-6 mb-6">
        <div className="flex items-start justify-between mb-6 pb-6 border-b border-gray-100">
          <div>
            <h1 className="font-display text-3xl font-light text-gray-900 mb-1">Order #{order.id}</h1>
            <p className="text-sm text-gray-500">Placed on {orderDate}</p>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold border ${status.color}`}>
            {status.icon}
            {status.label}
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-sm p-3 mb-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Order summary grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left column */}
          <div>
            <h3 className="font-semibold text-gray-800 text-sm mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="text-gray-900 font-medium">₹{(parseFloat(order.total_amount) + parseFloat(order.discount_amount)).toFixed(2)}</span>
              </div>
              {parseFloat(order.discount_amount) > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount {order.coupon_code ? `(${order.coupon_code})` : ''}:</span>
                  <span className="font-medium">-₹{parseFloat(order.discount_amount).toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-100 pt-3 flex justify-between">
                <span className="font-semibold text-gray-900">Total Amount:</span>
                <span className="font-semibold text-violet-600 text-base">₹{parseFloat(order.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div>
            <h3 className="font-semibold text-gray-800 text-sm mb-4">Shipping Address</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p className="font-semibold text-gray-900">{order.shipping_name}</p>
              <p>{order.shipping_address_line1}</p>
              {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
              <p>{order.shipping_city}, {order.shipping_state} {order.shipping_pincode}</p>
              <p>{order.shipping_country}</p>
              <p className="border-t border-gray-100 pt-2 font-medium text-gray-900">📞 {order.shipping_phone}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Order items with detailed view */}
      <div className="border border-gray-100 rounded-sm shadow-card p-6 mb-6">
        <h3 className="font-semibold text-gray-800 text-sm mb-4">Order Items</h3>
        <div className="space-y-6">
          {order.items && order.items.map((item) => (
            <div key={item.id} className="border border-gray-100 rounded-sm p-4">
              {/* Product info */}
              <div className="flex items-start gap-4 mb-4 pb-4 border-b border-gray-100">
                <div className="w-20 h-20 rounded-sm overflow-hidden bg-gray-100 flex-shrink-0">
                  <img
                    src={item.product_image ? (item.product_image.startsWith('http') ? item.product_image : `http://localhost:8000${item.product_image}`) : PLACEHOLDER}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = PLACEHOLDER; }}
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.product_name}</p>
                  <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}x @ ₹{parseFloat(item.price).toFixed(2)} each</p>
                  {item.product_variant && <p className="text-xs text-gray-500 mt-1">Variant: {item.product_variant}</p>}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">₹{parseFloat(item.price * item.quantity).toFixed(2)}</p>
                </div>
              </div>

              {/* Seller info */}
              <div className="mb-4 pb-4 border-b border-gray-100">
                <p className="text-xs text-gray-600 mb-2">Seller Information</p>
                <p className="text-sm font-medium text-gray-900">{item.seller_name || 'Pawar Jewellery'}</p>
              </div>

              {/* Rating section */}
              {isReturnable && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-600 font-medium">Rate this product</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRating(item.id, star)}
                        className="text-gray-300 hover:text-yellow-400 transition-colors"
                        title={`Rate ${star} stars`}
                      >
                        <Star size={20} fill={ratings[item.id] >= star ? 'currentColor' : 'none'} 
                          className={ratings[item.id] >= star ? 'text-yellow-400' : ''} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Return & Warranty Info */}
      {isReturnable && (
        <div className="border border-gray-100 rounded-sm shadow-card p-6 mb-6 bg-blue-50 border-blue-100">
          <div className="grid md:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-gray-600 font-medium mb-2">Return Policy</p>
              <p className="text-gray-900 font-semibold">Return available until {getReturnDeadline()}</p>
              <p className="text-xs text-gray-600 mt-1">Easy 30-day return or exchange on eligible items</p>
            </div>
            <div>
              <p className="text-gray-600 font-medium mb-2">Need Help?</p>
              <div className="flex gap-3">
                <button className="flex items-center gap-2 text-xs px-3 py-2 border border-blue-200 rounded-sm hover:bg-blue-100 text-blue-600 transition-colors">
                  <MessageCircle size={14} /> Chat with us
                </button>
                <button className="flex items-center gap-2 text-xs px-3 py-2 border border-blue-200 rounded-sm hover:bg-blue-100 text-blue-600 transition-colors">
                  <Phone size={14} /> Call support
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Price & GST Details */}
      <div className="border border-gray-100 rounded-sm shadow-card p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-8">
          {/* GST Details */}
          <div>
            <h3 className="font-semibold text-gray-800 text-sm mb-4">GST Details</h3>
            <div className="text-sm text-gray-600 space-y-2">
              <p><span className="text-gray-900 font-medium">Business Name:</span> {order.business_name || 'Pawar Jewellery'}</p>
              <p><span className="text-gray-900 font-medium">GST Number:</span> {order.gst_number || '27XXXXXX0613D1Z0'}</p>
            </div>
          </div>

          {/* Price Details */}
          <div>
            <h3 className="font-semibold text-gray-800 text-sm mb-4">Price Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-900">₹{(parseFloat(order.total_amount) + parseFloat(order.discount_amount)).toFixed(2)}</span>
              </div>
              {order.shipping_cost && parseFloat(order.shipping_cost) > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping Cost</span>
                  <span className="text-gray-900">₹{parseFloat(order.shipping_cost).toFixed(2)}</span>
                </div>
              )}
              {parseFloat(order.discount_amount) > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount {order.coupon_code ? `(${order.coupon_code})` : ''}</span>
                  <span className="font-medium">-₹{parseFloat(order.discount_amount).toFixed(2)}</span>
                </div>
              )}
              {order.tax_amount && parseFloat(order.tax_amount) > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax/GST</span>
                  <span className="text-gray-900">₹{parseFloat(order.tax_amount).toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-100 pt-3 flex justify-between">
                <span className="font-semibold text-gray-900">Total Amount</span>
                <span className="font-semibold text-violet-600 text-base">₹{parseFloat(order.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Details */}
      <div className="border border-gray-100 rounded-sm shadow-card p-6 mb-6">
        <h3 className="font-semibold text-gray-800 text-sm mb-4">Delivery Details</h3>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <p className="text-xs text-gray-600 uppercase tracking-wide mb-2">Delivery Address</p>
            <div className="text-sm text-gray-600 space-y-1">
              <p className="font-semibold text-gray-900">{order.shipping_name}</p>
              <p>{order.shipping_address_line1}</p>
              {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
              <p>{order.shipping_city}, {order.shipping_state} {order.shipping_pincode}</p>
              <p>{order.shipping_country}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-600 uppercase tracking-wide mb-2">Contact Information</p>
            <div className="text-sm space-y-3">
              <div>
                <p className="text-gray-600 text-xs mb-1">Primary Phone</p>
                <p className="text-gray-900 font-medium">{order.shipping_phone}</p>
              </div>
              {order.user_email && (
                <div>
                  <p className="text-gray-600 text-xs mb-1">Email</p>
                  <p className="text-gray-900 font-medium">{order.user_email}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="border border-gray-100 rounded-sm shadow-card p-6 mb-6">
        <h3 className="font-semibold text-gray-800 text-sm mb-4">Payment Method</h3>
        <p className="text-sm text-gray-900">{order.payment_method || 'Credit Card'}</p>
      </div>

      {/* Action buttons */}
      {order.can_cancel && (
        <div className="flex gap-3">
          <button
            onClick={handleCancelOrder}
            disabled={cancelling}
            className="flex-1 border border-red-200 rounded-sm px-4 py-3 text-red-600 font-medium text-sm hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelling ? 'Cancelling...' : '✕ Cancel Order'}
          </button>
          <button
            onClick={() => navigate('/orders')}
            className="flex-1 btn-primary"
          >
            Back to Orders
          </button>
        </div>
      )}
    </div>
  );
}