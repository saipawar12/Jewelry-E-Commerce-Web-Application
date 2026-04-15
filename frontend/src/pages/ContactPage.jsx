import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react';

const STORES = [
  { name: 'Pawar Jewellers', address: '341,Main Road Gandhi Chowk, Rahimatpur Maharashtra 415511', phone: '+91 20 2445 3131', hours: 'Mon–Sat 10am–8pm' },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1200));
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="bg-white">
      {/* Hero */}
      <div className="bg-gray-50 border-b border-gray-100 py-12 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex items-center justify-center gap-2 text-xs text-gray-400 mb-5">
            <Link to="/" className="hover:text-violet-700">Home</Link>
            <span>/</span>
            <span className="text-gray-700">Contact Us</span>
          </nav>
          <h1 className="font-display text-4xl font-light text-gray-900 mb-3">Get in Touch</h1>
          <p className="text-gray-500 text-sm max-w-md mx-auto">Our jewellery experts are here to help you find the perfect piece or answer any questions.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact info */}
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-xl text-gray-900 mb-5">Contact Information</h3>
              <div className="space-y-4">
                {[
                  { icon: <Phone size={16} className="text-violet-600" />, title: 'Phone', lines: ['+91 9860825275', '+91 9975099599'] },
                  { icon: <Mail size={16} className="text-violet-600" />, title: 'Email', lines: ['customerservice@pawarjewellers.com'] },
                  { icon: <Clock size={16} className="text-violet-600" />, title: 'Hours', lines: ['Sunday – Saturday', '10:00 AM – 6:00 PM'] },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-violet-50 flex items-center justify-center flex-shrink-0">{item.icon}</div>
                    <div>
                      <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">{item.title}</p>
                      {item.lines.map((l) => <p key={l} className="text-sm text-gray-500">{l}</p>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Store list */}
            <div>
              <h3 className="font-display text-xl text-gray-900 mb-4">Our Stores</h3>
              <div className="space-y-3">
                {STORES.map((store) => (
                  <div key={store.name} className="border border-gray-100 rounded-sm p-4 hover:border-violet-200 transition-all">
                    <div className="flex items-start gap-2.5">
                      <MapPin size={14} className="text-violet-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-gray-800 mb-0.5">{store.name}</p>
                        <p className="text-xs text-gray-500">{store.address}</p>
                        <p className="text-xs text-gray-500">{store.phone}</p>
                        <p className="text-xs text-gray-400 mt-1">{store.hours}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-2">
            <div className="border border-gray-100 rounded-sm p-7 shadow-card">
              {submitted ? (
                <div className="text-center py-12">
                  <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
                  <h3 className="font-display text-2xl text-gray-800 mb-2">Message Sent!</h3>
                  <p className="text-gray-500 text-sm mb-6">Thank you for reaching out. Our team will get back to you within 24 hours.</p>
                  <button onClick={() => setSubmitted(false)} className="btn-outline px-6 py-2.5 text-sm">Send Another Message</button>
                </div>
              ) : (
                <>
                  <h3 className="font-display text-2xl text-gray-800 mb-6">Send us a Message</h3>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Full Name *</label>
                        <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="Your name" className="input-field" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Phone Number</label>
                        <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 00000 00000" className="input-field" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5">Email Address *</label>
                      <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5">Subject *</label>
                      <select name="subject" value={form.subject} onChange={handleChange} required className="input-field">
                        <option value="">Select a topic</option>
                        <option>Product Enquiry</option>
                        <option>Order Status</option>
                        <option>Returns & Exchange</option>
                        <option>Book Appointment</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1.5">Message *</label>
                      <textarea
                        name="message" value={form.message} onChange={handleChange} required
                        placeholder="How can we help you?" rows={5}
                        className="input-field resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending…</>
                      ) : (
                        <><Send size={14} /> Send Message</>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>

            {/* Book appointment */}
            <div className="mt-5 bg-violet-50 border border-violet-100 rounded-sm p-5 flex items-start gap-4">
              <div className="text-2xl">💎</div>
              <div>
                <h4 className="font-semibold text-gray-800 text-sm mb-1">Prefer a Personal Consultation?</h4>
                <p className="text-xs text-gray-500 mb-3">Visit any of our stores and our experts will guide you through our complete collection.</p>
                <a href="tel:+1800233005" className="text-xs font-semibold text-violet-700 hover:underline">Call to Book Appointment →</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
