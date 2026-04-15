import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShoppingBag, Heart, MessageCircle, ChevronLeft, ChevronRight,
  Shield, Truck, RefreshCw, Award, Star, ChevronDown
} from 'lucide-react';
import { getProductDetail, getProducts } from '../api/index.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';

const BASE_URL = 'http://localhost:8000';

function getImageUrl(img) {
  if (!img) return 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=600&fit=crop&q=90';
  if (img.startsWith('http')) return img;
  return `${BASE_URL}/media/${img}`;
}

const TABS = ['Description', 'Details', 'Care Guide', 'Reviews'];
const PURITY_OPTIONS = ['22KT Yellow Gold', '18KT Yellow Gold', '18KT White Gold', '18KT Rose Gold'];

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { addItem, removeItem, isInWishlist } = useWishlist();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [activeTab, setActiveTab] = useState('Description');
  const [purity, setPurity] = useState(PURITY_OPTIONS[0]);
  const [pincode, setPincode] = useState('');
  const [pincodeMsg, setPincodeMsg] = useState('');
  const [addedToCart, setAddedToCart] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setSelectedImg(0);
    Promise.all([
      getProductDetail(id),
      getProducts(),
    ])
      .then(([prodRes, relRes]) => {
        setProduct(prodRes.data);
        const all = relRes.data?.results || relRes.data || [];
        setRelated(all.filter((p) => String(p.id) !== String(id)).slice(0, 4));
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const prod = product;
  const wishlisted = isInWishlist(prod?.id);
  const images = prod?.image
    ? [getImageUrl(prod.image)]
    : ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=600&fit=crop&q=90'];
  const price = prod?.price ? parseFloat(prod.price).toLocaleString('en-IN') : '–';

  const handleAddToCart = () => {
    if (!prod) return;
    addToCart(prod);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const checkPincode = () => {
    if (pincode.length === 6) setPincodeMsg('Deliverable in 5–7 business days');
    else setPincodeMsg('Enter a valid 6-digit pincode');
  };

  const nextImg = () => setSelectedImg((s) => (s + 1) % images.length);
  const prevImg = () => setSelectedImg((s) => (s - 1 + images.length) % images.length);

  // Loading skeleton
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="skeleton aspect-square rounded-sm" />
          <div className="space-y-4">
            <div className="h-8 skeleton rounded w-3/4" />
            <div className="h-6 skeleton rounded w-1/4" />
            <div className="h-4 skeleton rounded w-full" />
            <div className="h-4 skeleton rounded w-full" />
            <div className="h-12 skeleton rounded" />
            <div className="h-12 skeleton rounded" />
          </div>
        </div>
      </div>
    );
  }

  // Product not found
  if (!prod) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="font-display text-3xl text-gray-400 mb-4">Product not found</p>
        <Link to="/jewellery" className="btn-primary inline-block">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Breadcrumb */}
      <div className="border-b border-gray-100 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-xs text-gray-400">
            <Link to="/" className="hover:text-violet-700">Home</Link>
            <span>/</span>
            <Link to="/jewellery" className="hover:text-violet-700">All Jewellery</Link>
            <span>/</span>
            <span className="text-gray-700 line-clamp-1">{prod.name}</span>
          </nav>
        </div>
      </div>

      {/* Main product section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">

          {/* LEFT – Image gallery */}
          <div className="flex gap-3">
            {/* Thumbnails */}
            <div className="flex flex-col gap-2 w-16 flex-shrink-0">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImg(i)}
                  className={`w-16 h-16 rounded-sm overflow-hidden border-2 transition-all ${
                    i === selectedImg ? 'border-violet-600 shadow-sm' : 'border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <img
                    src={img}
                    alt={`View ${i + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = images[0]; }}
                  />
                </button>
              ))}
            </div>

            {/* Main image */}
            <div className="flex-1 relative">
              <div className="aspect-square rounded-lg overflow-hidden bg-gray-50 shadow-product relative group">
                <img
                  src={images[selectedImg]}
                  alt={prod.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { e.target.src = images[0]; }}
                />
                {images.length > 1 && (
                  <>
                    <button onClick={prevImg} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronLeft size={16} />
                    </button>
                    <button onClick={nextImg} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT – Product info */}
          <div>
            <p className="text-xs text-violet-600 font-semibold uppercase tracking-widest mb-2">
              {prod.category_name || 'Jewellery'} Collection
            </p>

            <h1 className="font-display text-2xl md:text-3xl font-light text-gray-900 leading-snug mb-3">
              {prod.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={13} className={i < 4 ? 'fill-violet-500 text-violet-500' : 'fill-gray-200 text-gray-200'} />
                ))}
              </div>
              <span className="text-xs text-gray-500">4.0 (128 reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-1">
              <span className="text-2xl font-semibold text-gray-900">₹{price}</span>
            </div>
            <p className="text-xs text-gray-400 mb-5">Taxes included.</p>

            <div className="border-t border-gray-100 mb-5" />

            {/* Metal Purity + Pincode */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div>
                <label className="text-xs text-gray-500 font-medium mb-1.5 block">Metal Purity</label>
                <div className="relative">
                  <select
                    value={purity}
                    onChange={(e) => setPurity(e.target.value)}
                    className="w-full border border-gray-200 rounded-sm px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-violet-400 appearance-none pr-8 bg-white"
                  >
                    {PURITY_OPTIONS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                  <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium mb-1.5 block">Your Pincode</label>
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder="Pincode"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => { setPincode(e.target.value.replace(/\D/g, '')); setPincodeMsg(''); }}
                    className="flex-1 border border-gray-200 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-violet-400 min-w-0"
                  />
                  <button
                    onClick={checkPincode}
                    className="px-3 py-2.5 bg-gray-900 text-white text-xs font-medium rounded-sm hover:bg-black transition-colors whitespace-nowrap"
                  >
                    CHECK
                  </button>
                </div>
                {pincodeMsg && (
                  <p className={`text-[11px] mt-1 ${pincodeMsg.includes('valid') ? 'text-red-500' : 'text-green-600'}`}>
                    {pincodeMsg}
                  </p>
                )}
              </div>
            </div>

            {/* Delivery */}
            <div className="flex items-center gap-2 mb-5">
              <Truck size={14} className="text-violet-600 flex-shrink-0" />
              <p className="text-sm text-gray-600">Dispatch in <strong>7 days</strong></p>
            </div>

            {/* Price breakup */}
            <div className="mb-5 border border-gray-100 rounded-sm overflow-hidden">
              <button
                onClick={() => setPriceOpen(!priceOpen)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <span className="flex items-center gap-2 font-medium">
                  <Shield size={14} className="text-violet-600" /> View price breakup
                </span>
                <ChevronDown size={14} className={`text-gray-400 transition-transform ${priceOpen ? 'rotate-180' : ''}`} />
              </button>
              {priceOpen && (
                <div className="border-t border-gray-100 px-4 py-3 bg-gray-50 text-sm space-y-1.5">
                  <div className="flex justify-between text-gray-600"><span>Metal Value</span><span>₹{Math.round(parseFloat(prod.price) * 0.85).toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Making Charges</span><span>₹{Math.round(parseFloat(prod.price) * 0.12).toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between text-gray-600"><span>GST (3%)</span><span>₹{Math.round(parseFloat(prod.price) * 0.03).toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between font-semibold text-gray-800 border-t border-gray-200 pt-1.5"><span>Total</span><span>₹{price}</span></div>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="space-y-2.5 mb-5">
              <button
                onClick={handleAddToCart}
                className={`w-full py-3.5 rounded-sm text-sm font-semibold tracking-wide transition-all flex items-center justify-center gap-2 ${
                  addedToCart ? 'bg-green-700 text-white' : 'bg-gray-900 hover:bg-black text-white'
                }`}
              >
                <ShoppingBag size={16} />
                {addedToCart ? 'Added to Cart!' : 'Add To Cart'}
              </button>

              <Link
                to="/checkout"
                className="w-full py-3.5 rounded-sm text-sm font-semibold tracking-wide bg-violet-700 hover:bg-violet-800 text-white transition-all flex items-center justify-center"
              >
                Buy Now
              </Link>

              <button
                onClick={() => wishlisted ? removeItem(prod.id) : addItem(prod.id)}
                className={`w-full py-3 rounded-sm text-sm font-medium border transition-all flex items-center justify-center gap-2 ${
                  wishlisted ? 'border-red-300 text-red-500 bg-red-50' : 'border-gray-300 text-gray-700 hover:border-violet-400 hover:text-violet-700'
                }`}
              >
                <Heart size={14} className={wishlisted ? 'fill-red-500' : ''} />
                {wishlisted ? 'Wishlisted' : 'Add to Wishlist'}
              </button>

              <a
                href="https://wa.me/918002335005"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-sm text-sm font-medium border border-green-400 text-green-600 hover:bg-green-50 transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle size={14} /> Enquire Now
              </a>
            </div>

            {/* Product meta */}
            <div className="space-y-1 text-xs text-gray-400 mb-5">
              {prod.metal_type && <p>Metal: <span className="text-gray-600 capitalize">{prod.metal_type}</span></p>}
              {prod.weight && <p>Weight: <span className="text-gray-600">{prod.weight}g</span></p>}
              {prod.stock !== undefined && <p>Stock: <span className="text-gray-600">{prod.stock > 0 ? `${prod.stock} available` : 'Out of stock'}</span></p>}
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: <Shield size={13} className="text-violet-600" />, text: 'BIS Hallmarked' },
                { icon: <RefreshCw size={13} className="text-violet-600" />, text: '14-Day Returns' },
                { icon: <Award size={13} className="text-violet-600" />, text: 'Certified Quality' },
                { icon: <Truck size={13} className="text-violet-600" />, text: 'Free Shipping' },
              ].map((b) => (
                <div key={b.text} className="flex items-center gap-2 bg-violet-50 rounded-sm px-3 py-2">
                  {b.icon}
                  <span className="text-xs text-gray-700 font-medium">{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-t border-gray-100 mt-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  activeTab === tab ? 'border-violet-600 text-violet-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="py-8">
            {activeTab === 'Description' && (
              <div className="max-w-3xl">
                <p className="text-gray-600 text-sm leading-relaxed">
                  {prod.description || 'No description available for this product.'}
                </p>
              </div>
            )}
            {activeTab === 'Details' && (
              <div className="max-w-2xl">
                <div className="grid grid-cols-2 gap-0 border border-gray-100 rounded-sm overflow-hidden text-sm">
                  {[
                    ['Category', prod.category_name || '–'],
                    ['Metal Type', prod.metal_type || '–'],
                    ['Weight', prod.weight ? `${prod.weight}g` : '–'],
                    ['Stock', prod.stock !== undefined ? prod.stock : '–'],
                    ['Featured', prod.is_featured ? 'Yes' : 'No'],
                  ].map(([key, val], i) => (
                    <React.Fragment key={key}>
                      <div className={`px-4 py-2.5 text-gray-500 font-medium border-b border-r border-gray-100 ${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>{key}</div>
                      <div className={`px-4 py-2.5 text-gray-800 border-b border-gray-100 capitalize ${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>{String(val)}</div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'Care Guide' && (
              <div className="max-w-2xl space-y-4">
                {[
                  { title: 'Storage', desc: 'Store your jewellery in the provided box or soft pouch to prevent scratches.' },
                  { title: 'Cleaning', desc: 'Use a soft, lint-free cloth to gently wipe the jewellery. Avoid harsh chemicals.' },
                  { title: 'Wearing', desc: 'Remove jewellery before bathing, swimming, or applying perfume and lotions.' },
                  { title: 'Professional Care', desc: 'Visit our store every 6–12 months for professional cleaning and inspection.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-600 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-gray-800 mb-1">{item.title}</p>
                      <p className="text-sm text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'Reviews' && (
              <div className="max-w-2xl">
                <div className="flex items-center gap-6 mb-6 p-5 bg-gray-50 rounded-sm">
                  <div className="text-center">
                    <p className="font-display text-5xl font-light text-gray-900">4.0</p>
                    <div className="flex gap-0.5 justify-center my-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={12} className={i < 4 ? 'fill-violet-500 text-violet-500' : 'fill-gray-200 text-gray-200'} />
                      ))}
                    </div>
                    <p className="text-xs text-gray-400">128 reviews</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[[5, 72], [4, 30], [3, 15], [2, 8], [1, 3]].map(([star, count]) => (
                      <div key={star} className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500 w-3">{star}</span>
                        <Star size={10} className="fill-violet-500 text-violet-500" />
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                          <div className="bg-violet-500 h-1.5 rounded-full" style={{ width: `${(count / 128) * 100}%` }} />
                        </div>
                        <span className="text-gray-400 w-4">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-400 text-center">No reviews yet for this product.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="border-t border-gray-100 bg-[#f5f0eb] py-12">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-end justify-between mb-8">
              <h2 className="section-title">You May Also Like</h2>
              <Link to="/jewellery" className="text-sm text-violet-700 font-medium hover:underline">View All →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}