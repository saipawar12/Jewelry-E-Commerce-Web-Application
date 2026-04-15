import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, ChevronRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { createOrder, createRazorpayOrder, verifyPayment } from '../api/index.js';
import CouponInput from '../components/CouponInput.jsx';
import { Tag } from 'lucide-react';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=80&h=80&fit=crop&q=80';

const STEPS = ['Address', 'Review', 'Payment'];

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [address, setAddress] = useState({
    full_name: user?.first_name ? `${user.first_name} ${user.last_name}` : '',
    phone: user?.phone || '',
    email: user?.email || '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
  });

  const tax = cartTotal * 0.03;
  const shipping = cartTotal >= 5000 ? 0 : 149;
  const discountAmount = appliedCoupon ? appliedCoupon.discount_amount : 0;
  const total = cartTotal + tax + shipping - discountAmount;

  const handleAddressChange = (e) => {
    setAddress((a) => ({ ...a, [e.target.name]: e.target.value }));
  };

  const validateAddress = () => {
    const required = ['full_name', 'phone', 'email', 'address_line1', 'city', 'state', 'pincode'];
    return required.every((k) => address[k].trim() !== '');
  };

  const handlePayment = async () => {
    if (!user) { navigate('/login'); return; }
    setLoading(true);
    setError('');

    // Razorpay checkout script must be loaded for `window.Razorpay` to exist.
    if (typeof window === 'undefined' || !window.Razorpay) {
      setError('Payment gateway not loaded. Please refresh the page and try again.');
      setLoading(false);
      return;
    }

    const formattedAddress = `${address.full_name}\n${address.address_line1}${address.address_line2 ? `, ${address.address_line2}` : ''}\n${address.city}, ${address.state} - ${address.pincode}\n${address.phone} | ${address.email}`;

    try {
      // Create order in Django with structured address fields
      const orderRes = await createOrder({
        items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity })),
        shipping_address: formattedAddress,
        // Structured address fields
        shipping_name: address.full_name,
        shipping_email: address.email,
        shipping_phone: address.phone,
        shipping_address_line1: address.address_line1,
        shipping_address_line2: address.address_line2,
        shipping_city: address.city,
        shipping_state: address.state,
        shipping_pincode: address.pincode,
        shipping_country: 'India',
        total_amount: total.toFixed(2),
        coupon_code: appliedCoupon?.code || '',
      });
      const orderId = orderRes.data.id;

      // Create Razorpay order
      const rzpRes = await createRazorpayOrder(orderId);
      const { razorpay_order_id, amount, currency, key } = rzpRes.data;

      const rzp = new window.Razorpay({
        key,
        amount,
        currency,
        name: 'Pawar Jewellers',
        description: 'Jewellery Purchase',
        order_id: razorpay_order_id,
        handler: async (response) => {
            try {
              await verifyPayment({
  razorpay_payment_id: response.razorpay_payment_id,
  razorpay_order_id: response.razorpay_order_id,
  razorpay_signature: response.razorpay_signature,
  order_id: orderId
});
              clearCart();
              navigate('/orders?success=1');
            } catch {
              setError('Payment verification failed. Contact support.');
              setLoading(false);
            }
          },
        prefill: { name: address.full_name, email: address.email, contact: address.phone },
        theme: { color: '#7c3aed' },
        modal: { ondismiss: () => setLoading(false) },
      });
      rzp.open();
    } catch (err) {
      setError(
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        err?.message ||
        'Something went wrong. Please try again.'
      );
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="font-display text-3xl text-gray-800 mb-4">Your cart is empty</h2>
        <Link to="/jewellery" className="btn-primary inline-block">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-7">
        <Link to="/" className="hover:text-violet-700">Home</Link>
        <span>/</span>
        <Link to="/cart" className="hover:text-violet-700">Cart</Link>
        <span>/</span>
        <span className="text-gray-700">Checkout</span>
      </nav>

      <h1 className="font-display text-3xl font-light text-gray-900 mb-8">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-9 max-w-md">
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${i <= step ? 'text-violet-700' : 'text-gray-400'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-all ${
                i < step ? 'bg-violet-700 border-violet-700 text-white' :
                i === step ? 'border-violet-700 text-violet-700 bg-white' :
                'border-gray-200 text-gray-400 bg-white'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className="text-sm font-medium">{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-px mx-3 ${i < step ? 'bg-violet-300' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left panel */}
        <div className="lg:col-span-2">
          {/* Step 0 – Address */}
          {step === 0 && (
            <div className="border border-gray-100 rounded-sm p-6 shadow-card">
              <h3 className="font-semibold text-gray-800 mb-5 flex items-center gap-2">
                <Truck size={16} className="text-violet-600" /> Shipping Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Full Name', name: 'full_name', type: 'text', span: 1 },
                  { label: 'Phone Number', name: 'phone', type: 'tel', span: 1 },
                  { label: 'Email Address', name: 'email', type: 'email', span: 2 },
                  { label: 'Address Line 1', name: 'address_line1', type: 'text', span: 2 },
                  { label: 'Address Line 2 (optional)', name: 'address_line2', type: 'text', span: 2 },
                  { label: 'City', name: 'city', type: 'text', span: 1 },
                  { label: 'State', name: 'state', type: 'text', span: 1 },
                  { label: 'Pincode', name: 'pincode', type: 'text', span: 1 },
                ].map((field) => (
                  <div key={field.name} className={field.span === 2 ? 'sm:col-span-2' : ''}>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">{field.label}</label>
                    <input
                      type={field.type}
                      name={field.name}
                      value={address[field.name]}
                      onChange={handleAddressChange}
                      className="input-field"
                      placeholder={field.label.replace(' (optional)', '')}
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={() => validateAddress() && setStep(1)}
                disabled={!validateAddress()}
                className="btn-primary mt-6 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue to Review <ChevronRight size={14} />
              </button>
            </div>
          )}

          {/* Step 1 – Review */}
          {step === 1 && (
            <div className="border border-gray-100 rounded-sm p-6 shadow-card">
              <h3 className="font-semibold text-gray-800 mb-5">Review Your Order</h3>

              {/* Address summary */}
              <div className="bg-gray-50 rounded-sm p-4 mb-5 text-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-800 mb-1">{address.full_name}</p>
                    <p className="text-gray-500">{address.address_line1}{address.address_line2 ? `, ${address.address_line2}` : ''}</p>
                    <p className="text-gray-500">{address.city}, {address.state} – {address.pincode}</p>
                    <p className="text-gray-500 mt-1">{address.phone} | {address.email}</p>
                  </div>
                  <button onClick={() => setStep(0)} className="text-xs text-violet-700 font-medium hover:underline flex-shrink-0">Edit</button>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-3 mb-5">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-3 items-center py-2 border-b border-gray-50">
                    <div className="w-14 h-14 rounded-sm overflow-hidden bg-gray-100 flex-shrink-0">
                      <img src={item.image || PLACEHOLDER} alt={item.name} className="w-full h-full object-cover" onError={(e) => { e.target.src = PLACEHOLDER; }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 line-clamp-1">{item.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold text-gray-800 flex-shrink-0">
                      ₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mb-5">
                <label className="block text-xs font-medium text-gray-600 mb-2 flex items-center gap-1">
                  <Tag size={11} /> Have a coupon?
                </label>
                <CouponInput
                  orderAmount={cartTotal + tax + shipping}
                  onApply={(data) => setAppliedCoupon({ code: data.code, discount_amount: data.discount_amount })}
                  onRemove={() => setAppliedCoupon(null)}
                  appliedCode={appliedCoupon?.code || ''}
                />
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(0)} className="btn-outline flex-1">← Back</button>
                <button onClick={() => setStep(2)} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  Proceed to Payment <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Step 2 – Payment */}
          {step === 2 && (
            <div className="border border-gray-100 rounded-sm p-6 shadow-card">
              <h3 className="font-semibold text-gray-800 mb-5 flex items-center gap-2">
                <Shield size={16} className="text-violet-600" /> Secure Payment
              </h3>

              <div className="bg-violet-50 border border-violet-100 rounded-sm p-4 mb-5 text-sm text-violet-700">
                You'll be redirected to Razorpay's secure payment gateway. We accept UPI, cards, net banking & wallets.
              </div>

              <div className="flex gap-3 flex-wrap mb-4">
                {['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'EMI', 'Wallet'].map((m) => (
                  <span key={m} className="text-xs border border-gray-200 rounded-sm px-2.5 py-1.5 text-gray-600 bg-white">{m}</span>
                ))}
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-sm border border-red-100 mb-4">{error}</div>
              )}

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-outline flex-1">← Back</button>
                <button
                  onClick={handlePayment}
                  disabled={loading}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing…</span>
                  ) : (
                    <>Pay ₹{total.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} <Shield size={13} /></>
                  )}
                </button>
              </div>

              <p className="text-xs text-gray-400 text-center mt-4">🔒 256-bit SSL encrypted payment</p>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="lg:col-span-1">
          <div className="border border-gray-100 rounded-sm p-5 shadow-card sticky top-24">
            <h3 className="font-semibold text-gray-800 text-sm mb-4 pb-3 border-b border-gray-100">Order Summary</h3>
            <div className="space-y-2.5 mb-4 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>₹{cartTotal.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">GST (3%)</span><span>₹{tax.toFixed(0)}</span></div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              {discountAmount > 0 && (
              <div className="flex justify-between text-green-600 font-medium">
                <span className="flex items-center gap-1"><Tag size={11} /> {appliedCoupon.code}</span>
                <span>–₹{discountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}
            </div>
            <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-100 pt-3 mb-4">
              <span>Total</span>
              <span>₹{total.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
            </div>
            <div className="space-y-1.5">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-sm overflow-hidden bg-gray-100 flex-shrink-0">
                    <img src={item.image || PLACEHOLDER} alt={item.name} className="w-full h-full object-cover" onError={(e) => { e.target.src = PLACEHOLDER; }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 line-clamp-1">{item.name}</p>
                    <p className="text-[11px] text-gray-400">×{item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
