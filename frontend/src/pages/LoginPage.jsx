import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Lock, Phone } from 'lucide-react';
import { loginUser, registerUser, getUserProfile } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    email: '', password: '', first_name: '', last_name: '',
    phone: '', confirm_password: '',
  });

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
    if (mode === 'login') {
      const res = await loginUser({ email: form.email, password: form.password });
      // store token first, then fetch profile
      localStorage.setItem('access_token', res.data.access);
      localStorage.setItem('refresh_token', res.data.refresh);
      const profileRes = await getUserProfile();
      login(res.data, profileRes.data);
      navigate('/');

    } else {
      if (form.password !== form.confirm_password) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }
      // register returns tokens directly — no need to login again
      const res = await registerUser({
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        last_name: form.last_name,
      });
      // store token first, then fetch profile
      localStorage.setItem('access_token', res.data.access);
      localStorage.setItem('refresh_token', res.data.refresh);
      const profileRes = await getUserProfile();
      login(res.data, profileRes.data);
      navigate('/');
    }
  } catch (err) {
    const data = err?.response?.data;
    setError(
      data?.detail ||
      data?.username?.[0] ||
      data?.email?.[0] ||
      data?.password?.[0] ||
      data?.non_field_errors?.[0] ||
      'Something went wrong. Please try again.'
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#faf8f5]">
      <div className="w-full max-w-md">
        <div className="bg-white border border-[#ede8e0] rounded-sm shadow-card p-8">
          {/* Logo */}
          <div className="text-center mb-7">
            <Link to="/" className="inline-flex items-center gap-2 justify-center">
              <div className="w-10 h-10 rounded-full border-2 border-violet-700 flex items-center justify-center">
                <span className="font-display text-violet-700 font-semibold">PJ</span>
              </div>
            </Link>
            <h1 className="font-display text-2xl font-light text-gray-900 mt-3">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {mode === 'login' ? 'Sign in to your Pawar Jewellers account' : 'Join the Pawar Jewellers family'}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex border border-gray-200 rounded-sm overflow-hidden mb-6">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                  mode === m ? 'bg-violet-700 text-white' : 'text-gray-500 hover:text-gray-700 bg-white'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-sm border border-red-100 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Register-only fields */}
            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">First Name</label>
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text" name="first_name" value={form.first_name}
                        onChange={handleChange} placeholder="First name" required
                        className="input-field pl-8"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Last Name</label>
                    <input
                      type="text" name="last_name" value={form.last_name}
                      onChange={handleChange} placeholder="Last name"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Phone Number</label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel" name="phone" value={form.phone}
                      onChange={handleChange} placeholder="+91 00000 00000"
                      className="input-field pl-8"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email" name="email" value={form.email}
                  onChange={handleChange} placeholder="you@example.com"
                  required autoComplete="email"
                  className="input-field pl-8"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPw ? 'text' : 'password'} name="password" value={form.password}
                  onChange={handleChange} placeholder="Min. 6 characters"
                  required autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="input-field pl-8 pr-10"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Confirm password — register only */}
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPw ? 'text' : 'password'} name="confirm_password"
                    value={form.confirm_password} onChange={handleChange}
                    placeholder="Repeat password" required autoComplete="new-password"
                    className="input-field pl-8"
                  />
                </div>
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Please wait…</>
              ) : (
                mode === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-5">
            By {mode === 'login' ? 'signing in' : 'creating an account'}, you agree to our{' '}
            <a href="#" className="text-violet-700 hover:underline">Terms</a> &{' '}
            <a href="#" className="text-violet-700 hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
}