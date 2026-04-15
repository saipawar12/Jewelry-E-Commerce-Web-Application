import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=200&h=200&fit=crop&q=80';

export default function CartPage() {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal } = useCart();

  const tax = cartTotal * 0.03;
  const shipping = cartTotal >= 5000 ? 0 : 149;
  const total = cartTotal + tax + shipping;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <ShoppingBag size={32} className="text-gray-300" />
        </div>
        <h2 className="font-display text-3xl text-gray-800 mb-3">Your cart is empty</h2>
        <p className="text-gray-500 text-sm mb-8">Looks like you haven't added anything yet.</p>
        <Link to="/jewellery" className="btn-primary inline-flex items-center gap-2">
          Continue Shopping <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-7">
        <Link to="/" className="hover:text-violet-700">Home</Link>
        <span>/</span>
        <span className="text-gray-700">Shopping Cart</span>
      </nav>

      <h1 className="font-display text-3xl font-light text-gray-900 mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {/* Header */}
          <div className="hidden sm:grid grid-cols-12 gap-4 text-xs font-semibold text-gray-400 uppercase tracking-wider pb-3 border-b border-gray-100">
            <div className="col-span-6">Product</div>
            <div className="col-span-2 text-center">Price</div>
            <div className="col-span-2 text-center">Qty</div>
            <div className="col-span-2 text-right">Subtotal</div>
          </div>

          {cart.map((item) => (
            <div key={item.id} className="grid grid-cols-12 gap-4 items-center py-4 border-b border-gray-100">
              {/* Product */}
              <div className="col-span-12 sm:col-span-6 flex gap-3">
                <Link to={`/product/${item.id}`}>
                  <div className="w-20 h-20 rounded-sm overflow-hidden bg-gray-50 flex-shrink-0">
                    <img
                      src={item.image || PLACEHOLDER}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = PLACEHOLDER; }}
                    />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.id}`}>
                    <p className="text-sm font-medium text-gray-800 hover:text-violet-700 transition-colors line-clamp-2 mb-1">{item.name}</p>
                  </Link>
                  <p className="text-xs text-gray-400">{item.category_name || 'Jewellery'}</p>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="mt-2 flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={11} /> Remove
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="col-span-4 sm:col-span-2 text-sm text-gray-700 sm:text-center">
                <span className="sm:hidden text-xs text-gray-400 mr-1">Price:</span>
                ₹{parseFloat(item.price).toLocaleString('en-IN')}
              </div>

              {/* Qty */}
              <div className="col-span-4 sm:col-span-2 flex items-center sm:justify-center gap-1">
                <button
                  onClick={() => updateQty(item.id, item.quantity - 1)}
                  className="w-7 h-7 border border-gray-200 rounded-sm flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  <Minus size={12} />
                </button>
                <span className="w-8 text-center text-sm font-medium text-gray-800">{item.quantity}</span>
                <button
                  onClick={() => updateQty(item.id, item.quantity + 1)}
                  className="w-7 h-7 border border-gray-200 rounded-sm flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  <Plus size={12} />
                </button>
              </div>

              {/* Subtotal */}
              <div className="col-span-4 sm:col-span-2 text-sm font-semibold text-gray-800 sm:text-right">
                <span className="sm:hidden text-xs text-gray-400 mr-1">Total:</span>
                ₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}
              </div>
            </div>
          ))}

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            <Link to="/jewellery" className="text-sm text-violet-700 font-medium hover:underline flex items-center gap-1">
              ← Continue Shopping
            </Link>
            <button
              onClick={clearCart}
              className="text-sm text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <Trash2 size={13} /> Clear Cart
            </button>
          </div>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="border border-gray-100 rounded-sm p-5 sticky top-24 shadow-card">
            <h3 className="font-semibold text-gray-800 text-base mb-5 pb-3 border-b border-gray-100">Order Summary</h3>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal ({cart.length} item{cart.length > 1 ? 's' : ''})</span>
                <span className="text-gray-700">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">GST (3%)</span>
                <span className="text-gray-700">₹{tax.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : 'text-gray-700'}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-gray-400">Add ₹{(5000 - cartTotal).toLocaleString('en-IN')} more for free shipping</p>
              )}
            </div>

            {/* Coupon 
            <div className="flex gap-2 mb-5">
              <input
                type="text"
                placeholder="Coupon code"
                className="flex-1 border border-gray-200 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-violet-400"
              />
              <button className="px-3 py-2 text-xs font-medium border border-gray-200 rounded-sm hover:border-violet-400 hover:text-violet-700 transition-colors">
                Apply
              </button>
            </div>*/}

            <div className="flex justify-between text-base font-semibold text-gray-900 border-t border-gray-100 pt-4 mb-5">
              <span>Total</span>
              <span>₹{total.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
            </div>

            <Link to="/checkout" className="btn-primary w-full text-center block py-3.5 text-sm">
              Proceed to Checkout →
            </Link>

            {/* Trust icons */}
            <div className="flex justify-center gap-4 mt-5 text-xs text-gray-400">
              <span>🔒 Secure Checkout</span>
              <span>✓ BIS Certified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
