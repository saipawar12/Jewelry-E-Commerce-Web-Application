import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Package, ChevronRight, CheckCircle, Clock, Truck, X } from 'lucide-react';
import { getOrders } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import OrderDetailsModal from '../components/OrderDetailsModal.jsx';

const STATUS_STYLES = {
  pending: { color: 'text-amber-600 bg-amber-50 border-amber-200', icon: <Clock size={12} />, label: 'Pending' },
  confirmed: { color: 'text-blue-600 bg-blue-50 border-blue-200', icon: <CheckCircle size={12} />, label: 'Confirmed' },
  shipped: { color: 'text-violet-600 bg-violet-50 border-violet-200', icon: <Truck size={12} />, label: 'Shipped' },
  delivered: { color: 'text-green-600 bg-green-50 border-green-200', icon: <CheckCircle size={12} />, label: 'Delivered' },
  cancelled: { color: 'text-red-600 bg-red-50 border-red-200', icon: <X size={12} />, label: 'Cancelled' },
};

const PLACEHOLDER = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=80&h=80&fit=crop&q=80';



export default function OrdersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [cancellingId, setCancellingId] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const justPaid = searchParams.get('success') === '1';

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getOrders()
      .then((r) => setOrders(r.data?.results || r.data || []))
      .catch(() => setOrders([]))   // ← empty array on error, no mock fallback
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Package size={40} className="text-gray-300 mx-auto mb-4" />
        <h2 className="font-display text-2xl text-gray-700 mb-3">Sign in to view your orders</h2>
        <Link to="/login" className="btn-primary inline-block">Sign In</Link>
      </div>
    );
  }

  const displayOrders = orders;

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    
    setCancellingId(orderId);
    
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        // Update order in the list
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
        alert('Order cancelled successfully');
      } else {
        const errData = await response.json();
        alert(errData.error || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Error cancelling order');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-7">
        <Link to="/" className="hover:text-violet-700">Home</Link>
        <span>/</span>
        <span className="text-gray-700">My Orders</span>
      </nav>

      <h1 className="font-display text-3xl font-light text-gray-900 mb-7">My Orders</h1>

      {/* Success banner */}
      {justPaid && (
        <div className="bg-green-50 border border-green-200 rounded-sm p-4 mb-6 flex items-center gap-3">
          <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-800">Payment Successful! 🎉</p>
            <p className="text-xs text-green-600">Your order has been placed. You'll receive a confirmation email shortly.</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="border border-gray-100 rounded-sm p-5">
              <div className="skeleton h-5 w-1/4 rounded mb-3" />
              <div className="skeleton h-4 w-1/2 rounded mb-2" />
              <div className="skeleton h-4 w-1/3 rounded" />
            </div>
          ))}
        </div>
      ) : displayOrders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={48} className="text-gray-200 mx-auto mb-4" />
          <h2 className="font-display text-2xl text-gray-600 mb-3">No orders yet</h2>
          <p className="text-sm text-gray-400 mb-6">Explore our collection and place your first order</p>
          <Link to="/jewellery" className="btn-primary inline-flex items-center gap-2">
            Shop Now <ChevronRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {displayOrders.map((order) => {
            const status = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
            return (
              <div key={order.id} className="border border-gray-100 rounded-sm shadow-card overflow-hidden">
                {/* Order header */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-gray-50 border-b border-gray-100">
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Order #</p>
                      <p className="font-semibold text-gray-800">{order.id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Placed On</p>
                      <p className="font-medium text-gray-700">
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Total</p>
                      <p className="font-semibold text-gray-800">₹{parseFloat(order.total_amount).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${status.color}`}>
                    {status.icon} {status.label}
                  </span>
                </div>

                {/* Order items */}
                <div className="divide-y divide-gray-50">
                  {(order.items || []).map((item) => (
                    <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                      <div className="w-14 h-14 rounded-sm overflow-hidden bg-gray-100 flex-shrink-0">
                        <img
                          src={item.image || PLACEHOLDER}
                          alt={item.product_name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = PLACEHOLDER; }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 line-clamp-1">{item.product_name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-800 flex-shrink-0">
                        ₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Order footer */}
                <div className="px-5 py-3 border-t border-gray-100 bg-white flex flex-wrap gap-3 justify-between items-center">
                  <div>
                    {order.status === 'shipped' && (
                      <p className="text-xs text-violet-700 font-medium">📦 Your order is on the way!</p>
                    )}
                    {order.status === 'delivered' && (
                      <p className="text-xs text-green-600 font-medium">✓ Delivered successfully</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {order.status === 'delivered' && (
                      <button className="text-xs border border-gray-200 rounded-sm px-3 py-1.5 text-gray-600 hover:border-violet-400 hover:text-violet-700 transition-colors">
                        Write Review
                      </button>
                    )}
                    <button 
                      onClick={() => setSelectedOrderId(order.id)}
                      className="text-xs border border-gray-200 rounded-sm px-3 py-1.5 text-gray-600 hover:border-violet-400 hover:text-violet-700 transition-colors font-medium"
                    >
                      Quick View
                    </button>
                    {/* <button 
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className="text-xs border border-gray-200 rounded-sm px-3 py-1.5 text-gray-600 hover:border-violet-400 hover:text-violet-700 transition-colors font-medium"
                    >
                      View Details
                    </button> */}
                    {['pending', 'confirmed'].includes(order.status) && (
                      <button 
                        onClick={() => handleCancelOrder(order.id)}
                        disabled={cancellingId === order.id}
                        className="text-xs border border-red-200 rounded-sm px-3 py-1.5 text-red-500 hover:bg-red-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {cancellingId === order.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Details Modal */}
      <OrderDetailsModal 
        orderId={selectedOrderId} 
        isOpen={!!selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />
    </div>
  );
}
