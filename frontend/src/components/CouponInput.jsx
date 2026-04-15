// components/CouponInput.jsx
import React, { useState } from 'react';
import { Tag, X, CheckCircle, Loader } from 'lucide-react';
import { applyCoupon } from '../api/index.js';

/**
 * CouponInput
 *
 * Props:
 *   orderAmount  {number}  — current cart subtotal (before discount)
 *   onApply      {fn}      — called with { code, discount_amount, final_amount }
 *   onRemove     {fn}      — called when coupon is cleared
 *   appliedCode  {string}  — currently applied code (controlled)
 */
export default function CouponInput({ orderAmount, onApply, onRemove, appliedCode }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleApply = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await applyCoupon(code.trim().toUpperCase(), orderAmount);
      onApply(res.data);
      setCode('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Invalid coupon');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setCode('');
    setError('');
    onRemove();
  };

  // Applied state
  if (appliedCode) {
    return (
      <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-sm px-3 py-2.5 text-sm">
        <CheckCircle size={14} className="text-green-600 flex-shrink-0" />
        <span className="flex-1 text-green-800 font-medium">
          Coupon <span className="font-bold">{appliedCode}</span> applied!
        </span>
        <button
          onClick={handleRemove}
          className="text-green-600 hover:text-red-500 transition-colors"
          title="Remove coupon"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={code}
            onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && handleApply()}
            placeholder="Enter coupon code"
            className="input-field pl-8 text-sm uppercase tracking-wider"
          />
        </div>
        <button
          onClick={handleApply}
          disabled={loading || !code.trim()}
          className="btn-primary text-sm px-4 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader size={13} className="animate-spin" /> : 'Apply'}
        </button>
      </div>
      {error && (
        <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
          <X size={11} /> {error}
        </p>
      )}
    </div>
  );
}
