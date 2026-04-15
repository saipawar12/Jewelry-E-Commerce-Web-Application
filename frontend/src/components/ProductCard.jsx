import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const BASE_URL = 'http://localhost:8000';
function getImageUrl(img) {
  if (!img) return 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&q=80';
  if (img.startsWith('http')) return img;
  return `${BASE_URL}/media/${img}`;
}

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&q=80';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { addItem, removeItem, isInWishlist } = useWishlist();
  const wishlisted = isInWishlist(product?.id);
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const imgSrc = getImageUrl(product?.image);
  const price = product?.price ? `₹${parseFloat(product.price).toLocaleString('en-IN')}` : '₹ –';
  const originalPrice = product?.original_price
    ? `₹${parseFloat(product.original_price).toLocaleString('en-IN')}`
    : null;

  return (
    <Link to={`/product/${product?.id}`} className="card-product block group">
      {/* Image area */}
      <div className="relative overflow-hidden bg-gray-50 aspect-square">
        <img
          src={imgSrc}
          alt={product?.name || 'Jewellery'}
          className="w-full h-full object-cover img-zoom"
          onError={(e) => { e.target.src = PLACEHOLDER_IMG; }}
          loading="lazy"
        />
        {/* Badges */}
        {product?.is_new && (
          <span className="absolute top-2.5 left-2.5 bg-violet-700 text-white text-[10px] font-semibold px-2 py-0.5 tracking-wide uppercase">
            New
          </span>
        )}
        {originalPrice && (
          <span className="absolute top-2.5 left-2.5 bg-gray-900 text-white text-[10px] font-semibold px-2 py-0.5 tracking-wide uppercase">
            Sale
          </span>
        )}

        {/* Wishlist */}
        <button
          onClick={(e) => {
              e.preventDefault();
              if (!user) return;
              wishlisted ? removeItem(product.id) : addItem(product.id);
            }}
          className="absolute top-2.5 right-2.5 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-all opacity-0 group-hover:opacity-100"
          aria-label="Add to wishlist"
        >
          <Heart
            size={14}
            className={wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}
          />
        </button>

        {/* Quick add */}
        <button
          onClick={handleAddToCart}
          className="absolute bottom-0 left-0 right-0 bg-gray-900 text-white text-xs font-medium py-2.5 tracking-wide translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex items-center justify-center gap-1.5"
        >
          <ShoppingBag size={13} />
          {added ? 'Added!' : 'Quick Add'}
        </button>
      </div>

      {/* Info */}
      <div className="p-3.5">
        <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">
          {product?.category_name || 'Jewellery'}
        </p>
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug mb-2">
          {product?.name || 'Premium Jewellery Piece'}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={10}
              className={i < 4 ? 'fill-violet-400 text-violet-400' : 'text-gray-200 fill-gray-200'}
            />
          ))}
          <span className="text-[10px] text-gray-400 ml-0.5">(24)</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-900">{price}</span>
          {originalPrice && (
            <span className="text-xs text-gray-400 line-through">{originalPrice}</span>
          )}
        </div>
        <p className="text-[10px] text-gray-400 mt-0.5">Taxes included</p>
      </div>
    </Link>
  );
}