import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Facebook, Instagram, Twitter, Youtube, CheckCircle, Loader } from 'lucide-react';
import { subscribeNewsletter } from '../api/index.js';

function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubscribe = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setSuccess('');
    setError('');
    try {
      const res = await subscribeNewsletter(email.trim());
      setSuccess(res.data.message || 'Subscribed!');
      setEmail('');
    } catch (err) {
      setError(err?.response?.data?.email?.[0] || err?.response?.data?.error || 'Please enter a valid email.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-sm px-3 py-2 mt-2">
        <CheckCircle size={12} className="flex-shrink-0" /> {success}
      </div>
    );
  }

  return (
    <div className="mt-5">
      <p className="text-xs font-medium text-gray-700 mb-2">Subscribe for updates</p>
      <div className="flex gap-1">
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(''); }}
          onKeyDown={(e) => e.key === 'Enter' && handleSubscribe()}
          placeholder="Your email"
          className="flex-1 border border-gray-200 rounded-sm px-3 py-2 text-xs focus:outline-none focus:border-violet-400"
        />
        <button
          onClick={handleSubscribe}
          disabled={loading || !email.trim()}
          className="bg-violet-700 text-white px-3 py-2 rounded-sm text-xs hover:bg-violet-800 transition-colors disabled:opacity-60 flex items-center gap-1"
        >
          {loading ? <Loader size={11} className="animate-spin" /> : 'Go'}
        </button>
      </div>
      {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-16">
      {/* Pawar Jewellers Promise strip */}
      <div className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-center">
          {[
            { icon: '↩', label: '14-Day Returns' },
            { icon: '🚚', label: 'Free Shipping' },
            { icon: '✓', label: 'Certified' },
            { icon: '🔄', label: 'Lifetime Buyback' },
            { icon: '💳', label: 'Easy Payments' },
            { icon: '🛡', label: 'Hallmarked' },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-1.5">
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs text-gray-600 font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-full border-2 border-red-700 flex items-center justify-center">
              <span className="font-display text-violet-700 font-semibold text-sm">PJ</span>
            </div>
            <div>
              <div className="font-display text-base font-semibold text-gray-900">Pawar Jewellers</div>
              <div className="text-[9px] text-gray-400 tracking-widest uppercase">Est. 2005 · Rahimatpur</div>
            </div>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed mb-4">
            Crafting timeless pieces since 2005. Every jewel tells a story.
          </p>
          <div className="flex gap-3">
            {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
              <a key={i} href="#" className="w-8 h-8 border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-violet-700 hover:border-violet-300 transition-all">
                <Icon size={13} />
              </a>
            ))}
          </div>
        </div>

        {/* Know Us */}
        <div>
          <h4 className="font-semibold text-gray-900 text-sm mb-4 tracking-wide">Know Us</h4>
          <ul className="space-y-2.5">
            {['Our Story'].map((l) => (
              <li key={l}>
                <Link to="/legacy" className="text-xs text-gray-500 hover:text-violet-700 transition-colors">{l}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Pawar Jewellers Promises */}
        <div>
          <h4 className="font-semibold text-gray-900 text-sm mb-4 tracking-wide">Pawar Jewellers Promises</h4>
          <ul className="space-y-2.5">
            {['14-Day Returns', 'Free Shipping',  'Lifetime Exchange', 'Gold Exchange'].map((l) => (
              <li key={l}>
                <a href="#" className="text-xs text-gray-500 hover:text-violet-700 transition-colors">{l}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Delight */}
        <div>
          <h4 className="font-semibold text-gray-900 text-sm mb-4 tracking-wide">Customer Delight</h4>
          <ul className="space-y-2.5">
            {[
              
              { label: 'Book Appointment', path: '/contact' },
              { label: 'Contact Us', path: '/contact' },
             
            ].map((l) => (
              <li key={l.label}>
                <Link to={l.path} className="text-xs text-gray-500 hover:text-violet-700 transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Get in Touch */}
        <div>
          <h4 className="font-semibold text-gray-900 text-sm mb-4 tracking-wide">Get in Touch</h4>
          <ul className="space-y-3">
            <li>
              <a href="mailto:customerservice@pawarjewellers.com" className="flex items-start gap-2 text-xs text-gray-500 hover:text-violet-700 transition-colors">
                <Mail size={12} className="mt-0.5 flex-shrink-0" />
                customerservice@pawarjewellers.com
              </a>
            </li>
            <li>
              <a href="tel:+1800233005" className="flex items-center gap-2 text-xs text-gray-500 hover:text-violet-700 transition-colors">
                <Phone size={12} className="flex-shrink-0" />
                +1800 233 5005
              </a>
            </li>
            <li className="flex items-start gap-2 text-xs text-gray-500">
              <MapPin size={12} className="mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-700 mb-0.5">Business Hours</p>
                <p>Sun – Sat: 10:00 AM – 6:00 PM</p>
              </div>
            </li>
          </ul>

          {/* ✅ Wired newsletter subscription */}
          <NewsletterBox />
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-400">© 2025 Pawar Jewellers Jewellery. All rights reserved.</p>
          <div className="flex gap-4 text-xs text-gray-400">
            <a href="#" className="hover:text-violet-700 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-violet-700 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-violet-700 transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
