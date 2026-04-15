import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search, User, Heart, ShoppingBag, MapPin, Phone, ChevronDown,
  Menu, X, LogOut, Package
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';

const NAV_LINKS = [
  { label: 'All Jewellery', path: '/jewellery' },
  { 
    label: 'Gold', 
    path: '/jewellery?metal_type=gold', 
    // sub: [
    //   { label: 'Gold Rings', path: '/jewellery?metal_type=gold&category=rings' },
    //   { label: 'Gold Necklaces', path: '/jewellery?metal_type=gold&category=necklace' },
    //   { label: 'Gold Bangles', path: '/jewellery?metal_type=gold&category=bangles' },
    //   { label: 'Gold Earrings', path: '/jewellery?metal_type=gold&category=earrings' }
    // ]
  },
  { 
    label: 'Silver', 
    path: '/jewellery?metal_type=silver', 
    // sub: [
    //   { label: 'Silver Rings', path: '/jewellery?metal_type=silver&category=rings' },
    //   { label: 'Silver Necklaces', path: '/jewellery?metal_type=silver&category=necklace' },
    //   { label: 'Silver Bangles', path: '/jewellery?metal_type=silver&category=bangles' },
    //   { label: 'Silver Earrings', path: '/jewellery?metal_type=silver&category=earrings' }
    // ]
  },
  { label: 'Platinum', path: '/jewellery?metal_type=platinum' },
  
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();   // ← added
  const navigate = useNavigate();
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jewellery?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <>
      {/* Top utility bar */}
      <div className="bg-gray-900 text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href="tel:+1800233005" className="flex items-center gap-1.5 hover:text-violet-300 transition-colors">
              <Phone size={11} />
              +1800 233 5005
            </a>
            <span className="hidden sm:flex items-center gap-1.5 text-gray-400">
              <a
                href="https://www.google.com/maps/place/Pawar+Jewellers/@17.5907788,74.1993978,79m/data=!3m1!1e3!4m6!3m5!1s0x3bc22d5f45939551:0xe1683dc7386fc3b7!8m2!3d17.5907385!4d74.199656!16s%2Fg%2F11g81d4x_s?entry=ttu&g_ep=EgoyMDI2MDMxMS4wIKXMDSoASAFQAw%3D%3D"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-1.5 text-gray-400"
              >
                <MapPin size={11} />
                Pawar Jewellers,341,Main Road Gandhi Chowk, Rahimatpur Maharashtra 415511
              </a>
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-gray-400">Free Shipping on orders above ₹5,000</span>
            {/* <a href="#" className="hover:text-violet-300 transition-colors hidden sm:block">Metal Rates</a> */}
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <header className={`sticky top-0 z-50 bg-white border-b border-gray-100 transition-shadow duration-300 ${scrolled ? 'shadow-md' : ''}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-9 h-9 rounded-full border-2 border-red-700 flex items-center justify-center">
                <span className="font-display text-violet-700 font-semibold text-sm">PJ</span>
              </div>
              <div className="hidden sm:block">
                <div className="font-display text-lg font-semibold text-gray-900 leading-tight tracking-wide">Pawar Jewellers</div>
                <div className="text-[9px] text-gray-400 tracking-widest uppercase">We make,You shine.</div>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-0.5">
              {NAV_LINKS.map((link) => (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => link.sub && setActiveDropdown(link.label)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <Link
                    to={link.path}
                    className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-violet-700 transition-colors rounded-sm"
                  >
                    {link.label}
                    {link.sub && <ChevronDown size={12} className="text-gray-400" />}
                  </Link>
                  {link.sub && activeDropdown === link.label && (
                    <div className="absolute top-full left-0 bg-white border border-gray-100 shadow-lg rounded-sm min-w-44 py-1 z-50">
                      {link.sub.map((s) => (
                        <Link
                          key={s.label}
                          to={s.path}
                          className="block px-4 py-2.5 text-sm text-gray-600 hover:text-violet-700 hover:bg-violet-50 transition-colors"
                        >
                          {s.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Right icons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2.5 text-gray-600 hover:text-violet-700 transition-colors"
                aria-label="Search"
              >
                <Search size={18} />
              </button>

              {user ? (
                <div className="relative group">
                  <button className="p-2.5 text-gray-600 hover:text-violet-700 transition-colors flex items-center gap-1">
                    <User size={18} />
                  </button>
                  <div className="absolute right-0 top-full bg-white border border-gray-100 shadow-lg rounded-sm min-w-44 py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <div className="px-4 py-2.5 border-b border-gray-100">
                      <p className="text-xs text-gray-500">Signed in as</p>
                      <p className="text-sm font-medium text-gray-800 truncate">{user.email}</p>
                    </div>
                    <Link to="/orders" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-violet-50 hover:text-violet-700">
                      <Package size={14} /> My Orders
                    </Link>
                    {/* ✅ Wishlist link in user dropdown */}
                    <Link to="/wishlist" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-violet-50 hover:text-violet-700">
                      <Heart size={14} /> My Wishlist
                    </Link>
                    <button
                      onClick={logout}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-600 hover:bg-violet-50 hover:text-violet-700"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="p-2.5 text-gray-600 hover:text-violet-700 transition-colors">
                  <User size={18} />
                </Link>
              )}

              {/* ✅ FIX: Heart icon now links to /wishlist (was /jewellery) */}
              {/* ✅ FIX: Shows wishlist item count badge when logged in */}
              <Link to="/wishlist" className="relative p-2.5 text-gray-600 hover:text-violet-700 transition-colors hidden sm:block">
                <Heart size={18} />
                {user && wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-violet-700 text-white text-[10px] font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </Link>

              <Link to="/cart" className="relative p-2.5 text-gray-600 hover:text-violet-700 transition-colors">
                <ShoppingBag size={18} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-violet-700 text-white text-[10px] font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Link>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2.5 text-gray-600 hover:text-violet-700 ml-1"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div className="border-t border-gray-100 bg-gray-50 px-4 py-3">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
              <input
                autoFocus
                type="text"
                placeholder="Search for jewellery, diamonds, gold..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 input-field text-sm"
              />
              <button type="submit" className="btn-primary px-5 py-2 text-sm">Search</button>
            </form>
          </div>
        )}

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white max-h-[70vh] overflow-y-auto">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className="block px-5 py-3.5 text-sm font-medium text-gray-700 hover:text-violet-700 hover:bg-violet-50 border-b border-gray-50 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="px-5 py-3 flex gap-4 border-t border-gray-100">
              {user ? (
                <>
                  <Link to="/orders" className="text-sm text-gray-600 hover:text-violet-700">My Orders</Link>
                  {/* ✅ Wishlist in mobile menu too */}
                  <Link to="/wishlist" className="text-sm text-gray-600 hover:text-violet-700">Wishlist</Link>
                  <button onClick={logout} className="text-sm text-gray-600 hover:text-violet-700">Sign Out</button>
                </>
              ) : (
                <Link to="/login" className="text-sm text-gray-600 hover:text-violet-700">Sign In</Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}