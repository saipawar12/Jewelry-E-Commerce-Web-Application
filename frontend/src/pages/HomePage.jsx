import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Shield, Truck, RefreshCw, Award } from 'lucide-react';
import { getProducts, getCategories } from '../api/index.js';
import ProductCard from '../components/ProductCard.jsx';

const BASE_URL = 'http://localhost:8000';

const HERO_SLIDES = [
  {
    title: "Rakshabandhan Special",
    subtitle: 'Celebrate Brilliance With Timeless Radiance',
    cta: 'Shop Now',
    badge: 'Coupon: RAKHI20',
    bg: 'from-violet-50 to-purple-50',
  },
  {
    title: 'Platinum Collection',
    subtitle: 'Masterpieces Crafted for Eternity',
    cta: 'Explore Now',
    badge: 'New Arrivals',
    bg: 'from-gray-50 to-slate-50',
  },
  {
    title: 'Bridal Collection',
    subtitle: 'Make Your Special Day Unforgettable',
    cta: 'Discover',
    badge: 'Exclusive',
    bg: 'from-rose-50 to-pink-50',
  },
];

const OCCASIONS = [
  { label: 'Wedding', img: 'https://www.tarinika.in/cdn/shop/files/UntitledSession8755.jpg?v=1704189192&width=2000' },
  { label: 'Gifting', img: 'https://www.tarinika.in/cdn/shop/files/TNX0320XHY_1e3c42c1-c516-4e85-96bc-9ce8315ef049.jpg?v=1724749541&width=2000' },
  { label: 'Daily Wear', img: 'https://www.tarinika.in/cdn/shop/files/TBX0109XW0J_c46aa440-9873-4136-a89d-5321123e0b9b.jpg?v=1726728687&width=2000' },
  { label: 'Traditional', img: 'https://www.tarinika.in/cdn/shop/files/1500x1500_1.jpg?v=1745296057&width=2000' },
];

const PROMISES = [
  { icon: <Truck size={22} className="text-violet-600" />, title: 'Free Shipping', desc: 'On orders above ₹5,000' },
  { icon: <RefreshCw size={22} className="text-violet-600" />, title: '14-Day Returns', desc: 'Hassle-free returns' },
  { icon: <Shield size={22} className="text-violet-600" />, title: 'Hallmarked', desc: 'BIS certified jewellery' },
  { icon: <Award size={22} className="text-violet-600" />, title: 'Lifetime Exchange', desc: 'On all our products' },
];

function getImageUrl(img) {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  return `${BASE_URL}/media/${img}`;
}

function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);
  const next = () => setCurrent((c) => (c + 1) % HERO_SLIDES.length);
  const prev = () => setCurrent((c) => (c - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  useEffect(() => {
    timerRef.current = setInterval(next, 5000);
    return () => clearInterval(timerRef.current);
  }, []);

  const slide = HERO_SLIDES[current];

  return (
    <div className={`relative bg-gradient-to-r ${slide.bg} overflow-hidden`}>
      <div className="max-w-7xl mx-auto px-4 min-h-[380px] flex items-center py-16">
        <div className="max-w-xl animate-fade-slide">
          <span className="inline-block bg-violet-100 text-violet-700 text-xs font-semibold px-3 py-1 rounded-full mb-4 tracking-wide uppercase">
            {slide.badge}
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-light text-gray-900 mb-3 leading-tight">
            {slide.title}
          </h1>
          <p className="text-gray-500 text-base mb-7 max-w-sm leading-relaxed">{slide.subtitle}</p>
          <Link to="/jewellery" className="inline-flex items-center gap-2 btn-primary text-sm">
            {slide.cta} <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all">
        <ChevronLeft size={18} className="text-gray-700" />
      </button>
      <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all">
        <ChevronRight size={18} className="text-gray-700" />
      </button>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
        {HERO_SLIDES.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`rounded-full transition-all ${i === current ? 'bg-violet-700 w-5 h-1.5' : 'bg-gray-300 w-1.5 h-1.5'}`}
          />
        ))}
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle, cta }) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-3">
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
      </div>
      {cta && (
        <Link to="/jewellery" className="flex items-center gap-1.5 text-violet-700 text-sm font-medium hover:gap-2.5 transition-all">
          {cta} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="border border-[#ede8e0] rounded-sm overflow-hidden">
      <div className="aspect-square skeleton" />
      <div className="p-3.5 space-y-2">
        <div className="h-3 skeleton rounded w-1/3" />
        <div className="h-4 skeleton rounded w-4/5" />
        <div className="h-4 skeleton rounded w-1/4" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getProducts({ featured: 'true' }),
      getProducts(),
      getCategories(),
    ])
      .then(([featuredRes, allRes, catRes]) => {
        const featured = featuredRes.data?.results || featuredRes.data || [];
        const all = allRes.data?.results || allRes.data || [];
        setFeaturedProducts(featured);
        // use non-featured as "new arrivals" section
        setAllProducts(all);
        setCategories(catRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // split products into two sections
  const newArrivals = allProducts.slice(0, 4);
  const bestSellers = featuredProducts.length ? featuredProducts.slice(0, 4) : allProducts.slice(4, 8);

  return (
    <div>
      <HeroSlider />

      {/* Promise bar */}
      <div className="bg-white border-b border-[#ede8e0]">
        <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {PROMISES.map((p) => (
            <div key={p.title} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-violet-50 flex items-center justify-center flex-shrink-0">{p.icon}</div>
              <div>
                <p className="text-xs font-semibold text-gray-800">{p.title}</p>
                <p className="text-[11px] text-gray-500">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories from backend */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-14">
          <SectionHeader title="Shop By Category" subtitle="Explore our collections" />
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat.id} to={`/jewellery?category=${cat.slug}`} className="group flex flex-col items-center gap-2.5">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-transparent group-hover:border-violet-400 transition-all shadow-sm bg-gray-100">
                  {cat.image ? (
                    <img
                      src={getImageUrl(cat.image)}
                      alt={cat.name}
                      className="w-full h-full object-cover img-zoom"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">💎</div>
                  )}
                </div>
                <p className="text-[11px] text-center text-gray-600 font-medium leading-tight group-hover:text-violet-700 transition-colors">{cat.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section className="bg-[#f5f0eb] py-14">
        <div className="max-w-7xl mx-auto px-4">
          <SectionHeader title="New Arrivals" subtitle="Fresh designs just landed" cta="View All" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : newArrivals.length > 0
                ? newArrivals.map((p) => <ProductCard key={p.id} product={p} />)
                : <p className="col-span-4 text-center text-gray-400 py-10 text-sm">No products yet. Add products from the admin panel.</p>
            }
          </div>
        </div>
      </section>

      {/* Brand Story */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0 rounded-lg overflow-hidden shadow-card border border-[#ede8e0]">
          <div className="bg-gray-100 aspect-video md:aspect-auto min-h-[240px]">
            <img
              src="https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=700&h=500&fit=crop&q=80"
              alt="Pawar Jewellers Story"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 md:p-12 flex flex-col justify-center bg-white">
            <span className="text-xs font-semibold text-violet-600 tracking-widest uppercase mb-3">Pawar Jewellers</span>
            <h2 className="font-display text-3xl md:text-4xl font-light text-gray-900 mb-4 leading-snug">
              Beginnings — <em>the cornerstone of each story!</em>
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              At Pawar Jewellers, a jewel is your testimony to generations, a memento of exceptional craftsmanship. Since 2005, Pawar Jewellers has been creating memories through our distinct collections.
            </p>
            <Link to="/legacy" className="inline-flex items-center gap-2 text-violet-700 font-medium text-sm hover:gap-3 transition-all">
              Read More <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured / Best Sellers */}
      <section className="bg-white py-14">
        <div className="max-w-7xl mx-auto px-4">
          <SectionHeader title="Best Sellers" subtitle="Our most cherished pieces" cta="View All" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : bestSellers.length > 0
                ? bestSellers.map((p) => <ProductCard key={p.id} product={p} />)
                : <p className="col-span-4 text-center text-gray-400 py-10 text-sm">No featured products yet. Mark products as featured in admin.</p>
            }
          </div>
        </div>
      </section>

      {/* Shop by Occasion — static UI only */}
      <section className="bg-[#f5f0eb] py-14">
        <div className="max-w-7xl mx-auto px-4">
          <SectionHeader title="Shop By Occasion" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {OCCASIONS.map((occ) => (
              <Link key={occ.label} to="/jewellery" className="group relative aspect-[3/2] overflow-hidden rounded-sm shadow-card">
                <img src={occ.img} alt={occ.label} className="w-full h-full object-cover img-zoom" />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />
                <span className="absolute bottom-3 left-3 text-white font-semibold text-sm tracking-wide">{occ.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}