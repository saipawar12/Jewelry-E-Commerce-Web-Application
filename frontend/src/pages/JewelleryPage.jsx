import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, Grid2X2, LayoutList } from 'lucide-react';
import { getProducts, getCategories } from '../api/index.js';
import ProductCard from '../components/ProductCard.jsx';

const SORT_OPTIONS = [
  { label: 'Default', value: '' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Featured', value: 'featured' },
];

const PRICE_RANGES = [
  { label: 'Under ₹10,000', min: 0, max: 10000 },
  { label: '₹10,000 – ₹25,000', min: 10000, max: 25000 },
  { label: '₹25,000 – ₹50,000', min: 25000, max: 50000 },
  { label: '₹50,000 – ₹1,00,000', min: 50000, max: 100000 },
  { label: 'Above ₹1,00,000', min: 100000, max: 999999 },
];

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

export default function JewelleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState(searchParams.get('sort') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedMetal, setSelectedMetal] = useState(searchParams.get('metal_type') || '');
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [gridCols, setGridCols] = useState(4);

  useEffect(() => {
    setSort(searchParams.get('sort') || '');
    setSelectedCategory(searchParams.get('category') || '');
    setSelectedMetal(searchParams.get('metal_type') || '');
  }, [searchParams]);

  useEffect(() => {
    getCategories()
      .then((r) => setCategories(r.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};

    if (selectedCategory) params.category = selectedCategory;
    if (selectedMetal) params.metal_type = selectedMetal;
    if (sort === 'featured') params.featured = 'true';
    if (searchParams.get('search')) params.search = searchParams.get('search');

    getProducts(params)
      .then((r) => {
        let data = r.data?.results || r.data || [];

        // client-side price filter (backend doesn't support it)
        if (selectedPrice) {
          data = data.filter((p) => {
            const price = parseFloat(p.price);
            return price >= selectedPrice.min && price <= selectedPrice.max;
          });
        }

        // client-side sort
        if (sort === 'price_asc') data = [...data].sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        if (sort === 'price_desc') data = [...data].sort((a, b) => parseFloat(b.price) - parseFloat(a.price));

        setProducts(data);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedMetal, selectedPrice, sort, searchParams]);

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedMetal('');
    setSelectedPrice(null);
    setSort('');
    setSearchParams(prev => {
      const p = Object.fromEntries(prev);
      delete p.category;
      delete p.metal_type;
      delete p.sort;
      return p;
    });
  };

  const hasFilters = selectedCategory || selectedMetal || selectedPrice || searchParams.get('search');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <a href="/" className="hover:text-violet-700">Home</a>
        <span>/</span>
        <span className="text-gray-700">All Jewellery</span>
        {selectedCategory && <><span>/</span><span className="text-gray-700 capitalize">{selectedCategory}</span></>}
      </nav>

      <div className="flex items-start gap-6">
        {/* Sidebar — desktop */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-24 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 text-sm">Filters</h3>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-violet-700 hover:underline">Clear all</button>
              )}
            </div>

            {/* Category from backend */}
            {categories.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Category</h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="category" checked={!selectedCategory} onChange={() => { setSelectedCategory(''); setSearchParams(prev => { const p = Object.fromEntries(prev); delete p.category; return p; }); }} className="accent-violet-600 w-3.5 h-3.5" />
                    <span className="text-sm text-gray-600 hover:text-violet-700">All</span>
                  </label>
                  {categories.map((cat) => (
                    <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio" name="category"
                        checked={selectedCategory === cat.slug}
                        onChange={() => { setSelectedCategory(cat.slug); setSearchParams(prev => ({ ...Object.fromEntries(prev), category: cat.slug })); }}
                        className="accent-violet-600 w-3.5 h-3.5"
                      />
                      <span className="text-sm text-gray-600 group-hover:text-violet-700 transition-colors">{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Metal type */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Metal Type</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="metal" checked={!selectedMetal} onChange={() => { setSelectedMetal(''); setSearchParams(prev => { const p = Object.fromEntries(prev); delete p.metal_type; return p; }); }} className="accent-violet-600 w-3.5 h-3.5" />
                  <span className="text-sm text-gray-600">All</span>
                </label>
                {['gold', 'silver', 'platinum'].map((m) => (
                  <label key={m} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio" name="metal"
                      checked={selectedMetal === m}
                      onChange={() => { setSelectedMetal(m); setSearchParams(prev => ({ ...Object.fromEntries(prev), metal_type: m })); }}
                      className="accent-violet-600 w-3.5 h-3.5"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-violet-700 capitalize">{m}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Price Range</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="price" checked={!selectedPrice} onChange={() => setSelectedPrice(null)} className="accent-violet-600 w-3.5 h-3.5" />
                  <span className="text-sm text-gray-600">All</span>
                </label>
                {PRICE_RANGES.map((range) => (
                  <label key={range.label} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio" name="price"
                      checked={selectedPrice?.label === range.label}
                      onChange={() => setSelectedPrice(range)}
                      className="accent-violet-600 w-3.5 h-3.5"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-violet-700 transition-colors">{range.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
            <p className="text-sm text-gray-500">
              {loading ? 'Loading…' : `${products.length} product${products.length !== 1 ? 's' : ''}`}
              {searchParams.get('search') && (
                <span className="ml-2 text-gray-700">for "<strong>{searchParams.get('search')}</strong>"</span>
              )}
            </p>
            <div className="flex items-center gap-3">
              <button onClick={() => setFiltersOpen(true)} className="lg:hidden flex items-center gap-1.5 border border-gray-200 rounded-sm px-3 py-2 text-sm text-gray-600 hover:border-violet-400 transition-colors">
                <SlidersHorizontal size={14} /> Filters
              </button>
              <div className="relative">
                <select value={sort} onChange={(e) => { setSort(e.target.value); setSearchParams(prev => { const p = Object.fromEntries(prev); if (e.target.value) p.sort = e.target.value; else delete p.sort; return p; }); }}
                  className="border border-gray-200 rounded-sm px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-violet-400 appearance-none pr-8 bg-white">
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              <div className="hidden sm:flex items-center border border-gray-200 rounded-sm overflow-hidden">
                <button onClick={() => setGridCols(4)} className={`p-2 ${gridCols === 4 ? 'bg-gray-100' : 'bg-white'} hover:bg-gray-50 transition-colors`}>
                  <Grid2X2 size={15} className="text-gray-600" />
                </button>
                <button onClick={() => setGridCols(3)} className={`p-2 ${gridCols === 3 ? 'bg-gray-100' : 'bg-white'} hover:bg-gray-50 border-l border-gray-200`}>
                  <LayoutList size={15} className="text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* Active chips */}
          {hasFilters && (
            <div className="flex flex-wrap gap-2 mb-4">
              {selectedCategory && (
                <span className="flex items-center gap-1 bg-violet-50 text-violet-700 text-xs px-2.5 py-1 rounded-full border border-violet-200">
                  {selectedCategory} <button onClick={() => setSelectedCategory('')}><X size={11} /></button>
                </span>
              )}
              {selectedMetal && (
                <span className="flex items-center gap-1 bg-violet-50 text-violet-700 text-xs px-2.5 py-1 rounded-full border border-violet-200 capitalize">
                  {selectedMetal} <button onClick={() => setSelectedMetal('')}><X size={11} /></button>
                </span>
              )}
              {selectedPrice && (
                <span className="flex items-center gap-1 bg-violet-50 text-violet-700 text-xs px-2.5 py-1 rounded-full border border-violet-200">
                  {selectedPrice.label} <button onClick={() => setSelectedPrice(null)}><X size={11} /></button>
                </span>
              )}
            </div>
          )}

          {/* Grid */}
          <div className={`grid gap-4 ${gridCols === 4 ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : products.map((p) => <ProductCard key={p.id} product={p} />)
            }
          </div>

          {!loading && products.length === 0 && (
            <div className="text-center py-20">
              <p className="font-display text-2xl text-gray-400 mb-3">No products found</p>
              <p className="text-sm text-gray-400 mb-5">Try adjusting your filters or add products from the admin panel.</p>
              <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-white overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-800">Filters</h3>
              <button onClick={() => setFiltersOpen(false)}><X size={18} className="text-gray-600" /></button>
            </div>
            <div className="space-y-5">
              {categories.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Category</h4>
                  <label className="flex items-center gap-2 mb-2 cursor-pointer">
                    <input type="radio" name="cat-m" checked={!selectedCategory} onChange={() => { setSelectedCategory(''); setSearchParams(prev => { const p = Object.fromEntries(prev); delete p.category; return p; }); }} className="accent-violet-600" />
                    <span className="text-sm text-gray-600">All</span>
                  </label>
                  {categories.map((cat) => (
                    <label key={cat.id} className="flex items-center gap-2 mb-2 cursor-pointer">
                      <input type="radio" name="cat-m" checked={selectedCategory === cat.slug} onChange={() => { setSelectedCategory(cat.slug); setSearchParams(prev => ({ ...Object.fromEntries(prev), category: cat.slug })); }} className="accent-violet-600" />
                      <span className="text-sm text-gray-600">{cat.name}</span>
                    </label>
                  ))}
                </div>
              )}
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Price Range</h4>
                <label className="flex items-center gap-2 mb-2 cursor-pointer">
                  <input type="radio" name="price-m" checked={!selectedPrice} onChange={() => setSelectedPrice(null)} className="accent-violet-600" />
                  <span className="text-sm text-gray-600">All</span>
                </label>
                {PRICE_RANGES.map((range) => (
                  <label key={range.label} className="flex items-center gap-2 mb-2 cursor-pointer">
                    <input type="radio" name="price-m" checked={selectedPrice?.label === range.label} onChange={() => setSelectedPrice(range)} className="accent-violet-600" />
                    <span className="text-sm text-gray-600">{range.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <button onClick={() => setFiltersOpen(false)} className="btn-primary w-full mt-6">Apply Filters</button>
          </div>
        </div>
      )}
    </div>
  );
}