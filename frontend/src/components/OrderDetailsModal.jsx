import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Clock, Truck, Copy, Check } from 'lucide-react';
import { getOrderDetail } from '../api/index.js';

const STATUS_STYLES = {
  pending: { color: 'text-amber-600 bg-amber-50 border-amber-200', icon: <Clock size={14} />, label: 'Pending' },
  confirmed: { color: 'text-blue-600 bg-blue-50 border-blue-200', icon: <CheckCircle size={14} />, label: 'Confirmed' },
  shipped: { color: 'text-violet-600 bg-violet-50 border-violet-200', icon: <Truck size={14} />, label: 'Shipped' },
  delivered: { color: 'text-green-600 bg-green-50 border-green-200', icon: <CheckCircle size={14} />, label: 'Delivered' },
  cancelled: { color: 'text-red-600 bg-red-50 border-red-200', icon: <X size={14} />, label: 'Cancelled' },
};

const PLACEHOLDER = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=80&h=80&fit=crop&q=80';

export default function OrderDetailsModal({ orderId, isOpen, onClose }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || !orderId) return;

    setLoading(true);
    getOrderDetail(orderId)
      .then((r) => setOrder(r.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId, isOpen]);

  if (!isOpen) return null;

  const handleCopyOrderId = () => {
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
        <div className="bg-white w-full sm:w-full sm:max-w-md rounded-t-2xl sm:rounded-lg shadow-lg sm:max-h-[90vh] overflow-y-auto animate-pulse">
          <div className="p-6 space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
        <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Order Details</h2>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
              <X size={20} />
            </button>
          </div>
          <p className="text-sm text-gray-600">Order not found</p>
        </div>
      </div>
    );
  }

  const status = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
  const orderDate = new Date(order.created_at).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-lg shadow-lg sm:max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Order #{order.id}</h2>
            <p className="text-xs text-gray-500 mt-1">{orderDate}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status Badge */}
          <div className={`flex items-center gap-2 px-3 py-2 rounded-full w-fit text-sm font-semibold border ${status.color}`}>
            {status.icon}
            {status.label}
          </div>

          {/* Copy Order ID */}
          <button
            onClick={handleCopyOrderId}
            className="w-full flex items-center justify-between px-3 py-2 border border-gray-200 rounded-sm hover:bg-gray-50 transition-colors text-xs"
          >
            <span className="text-gray-600">Order ID: {order.id}</span>
            {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
          </button>

          {/* Order Items Preview */}
          <div>
            <h3 className="font-semibold text-gray-800 text-sm mb-3">Items ({order.items?.length || 0})</h3>
            <div className="space-y-2">
              {order.items?.slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-sm">
                  <div className="w-12 h-12 rounded-sm overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                      src={item.product_image ? (item.product_image.startsWith('http') ? item.product_image : `http://localhost:8000${item.product_image}`) : PLACEHOLDER}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = PLACEHOLDER; }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{item.product_name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-xs font-semibold text-gray-900 flex-shrink-0">₹{parseFloat(item.price * item.quantity).toFixed(0)}</p>
                </div>
              ))}
              {order.items?.length > 3 && (
                <p className="text-xs text-gray-500 pt-2 text-center">
                  +{order.items.length - 3} more item{order.items.length - 4 !== 0 ? 's' : ''}
                </p>
              )}
            </div>
          </div>

          {/* Price Summary */}
          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-900">₹{(parseFloat(order.total_amount) + parseFloat(order.discount_amount)).toFixed(0)}</span>
            </div>
            {parseFloat(order.discount_amount) > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span className="font-medium">-₹{parseFloat(order.discount_amount).toFixed(0)}</span>
              </div>
            )}
            <div className="border-t border-gray-100 pt-2 flex justify-between font-semibold">
              <span className="text-gray-900">Total</span>
              <span className="text-violet-600">₹{parseFloat(order.total_amount).toFixed(0)}</span>
            </div>
          </div>

          {/* Delivery Address */}
          <div>
            <h3 className="font-semibold text-gray-800 text-sm mb-2">Delivery Address</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              {order.shipping_name}<br />
              {order.shipping_address_line1}<br />
              {order.shipping_city}, {order.shipping_state} {order.shipping_pincode}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-200 rounded-sm text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
            {/* <a
              href={`/orders/${order.id}`}
              className="flex-1 px-4 py-2 bg-violet-600 rounded-sm text-sm font-medium text-white hover:bg-violet-700 transition-colors text-center"
            >
              View Full Details
            </a> */}
          </div>
        </div>
      </div>
    </div>
  );
}
