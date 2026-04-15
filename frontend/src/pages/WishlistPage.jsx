import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const BASE_URL = 'http://localhost:8000';
function getImageUrl(img) {
  if (!img) return 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&q=80';
  if (img.startsWith('http')) return img;
  return `${BASE_URL}/media/${img}`;
}

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&q=80';

export default function WishlistPage() {
  const { user } = useAuth();
  const { wishlist, removeItem, moveToCart, loading } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = async (product) => {
    try {
      await moveToCart(product.id);
      addToCart(product);
    } catch (error) {
      console.error('Failed to move to cart:', error);
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Heart size={40} className="text-gray-300 mx-auto mb-4" />
        <h2 className="font-display text-2xl text-gray-700 mb-3">Sign in to view your wishlist</h2>
        <Link to="/login" className="btn-primary inline-block">Sign In</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-lg h-64"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-7">
        <Link to="/" className="hover:text-violet-700">Home</Link>
        <span>/</span>
        <span>Wishlist</span>
      </nav>

      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl text-gray-900">My Wishlist</h1>
        <span className="text-sm text-gray-600">{wishlist.length} items</span>
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-20">
          <Heart size={48} className="text-gray-300 mx-auto mb-4" />
          <h2 className="font-display text-2xl text-gray-700 mb-3">Your wishlist is empty</h2>
          <p className="text-gray-600 mb-6">Start adding items you love to your wishlist</p>
          <Link to="/jewellery" className="btn-primary inline-block">Browse Jewellery</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlist.map((item) => {
            const product = item.product;
            const imgSrc = getImageUrl(product?.image);
            const price = product?.price ? `₹${parseFloat(product.price).toLocaleString('en-IN')}` : '₹ –';
            const originalPrice = product?.original_price
              ? `₹${parseFloat(product.original_price).toLocaleString('en-IN')}`
              : null;

            return (
              <div key={item.id} className="card-product group">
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
                    <span className="absolute top-2.5 right-2.5 bg-red-500 text-white text-[10px] font-semibold px-2 py-0.5 tracking-wide uppercase">
                      Sale
                    </span>
                  )}
                  {/* Wishlist button */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeItem(product.id);
                    }}
                    className="absolute top-2.5 right-2.5 bg-white/80 hover:bg-white p-1.5 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} className="text-red-500" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-medium text-gray-900 mb-1 line-clamp-2 group-hover:text-violet-700 transition-colors">
                    {product?.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                    {product?.category?.name}
                  </p>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-semibold text-gray-900">{price}</span>
                    {originalPrice && (
                      <span className="text-sm text-gray-500 line-through">{originalPrice}</span>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleMoveToCart(product);
                    }}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                  >
                    <ShoppingBag size={16} />
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}