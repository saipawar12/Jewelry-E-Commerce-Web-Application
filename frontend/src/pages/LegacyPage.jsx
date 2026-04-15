import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const MILESTONES = [
  { year: '2005', title: 'Founded in Rahimatpur', desc: 'Pawar Jewellers started his jewellery business on bajar peth rahimatpur, with a commitment to quality and trust.' },
  { year: '2010', title: 'Second Generation', desc: 'The family legacy continued with expanded craftsmanship and introduction of hallmarked jewellery.' },
  { year: '2014', title: 'Platinum Collection', desc: 'Launched our first dedicated Platinum collection, bringing certified diamonds to every Indian household.' },
  { year: '2015', title: 'Store Expansion', desc: '“From a small shop, Pawar Jewellers has grown into a well-known and trusted jewellery store in Rahimatpur Bajar Peth.”' },
  { year: '2024', title: 'Digital Presence', desc: 'Launched online marketing and photos,designs, making timeless jewellery accessible across the rahimatpur  with secure shopping.' },
  { year: '2026', title: 'Celebrating 21 Years', desc: 'Still family-owned, still committed to the same values: quality, trust, and timeless beauty.' },
];

const VALUES = [
  { icon: '🔍', title: 'Transparency', desc: 'Every piece comes with complete price breakup including metal value and making charges.' },
  { icon: '🏅', title: 'Quality', desc: 'BIS hallmarked jewellery crafted to the highest purity standards by master artisans.' },
  { icon: '🤝', title: 'Trust', desc: 'Four generations of family trust built on honest dealings and exceptional customer service.' },
  { icon: '♻️', title: 'Sustainability', desc: 'Responsible sourcing of metals and gemstones with a commitment to ethical practices.' },
];

export default function LegacyPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gray-900 text-white">
        <img
          src="https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=1400&h=500&fit=crop&q=80"
          alt="Pawar Jewellers Legacy"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative max-w-7xl mx-auto px-4 py-24 text-center">
          <nav className="flex items-center justify-center gap-2 text-xs text-gray-400 mb-6">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-gray-300">Our Legacy</span>
          </nav>
          <h1 className="font-display text-5xl md:text-6xl font-light mb-4 leading-tight">
            21 Years of<br /><em>Timeless Trust</em>
          </h1>
          <p className="text-gray-300 text-base max-w-xl mx-auto">
            Two generations of a family dedicated to crafting jewellery that carries stories, love, and legacy.
          </p>
        </div>
      </div>

      {/* Brand story */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-semibold text-violet-600 tracking-widest uppercase mb-3 block">Our Story</span>
            <h2 className="font-display text-4xl font-light text-gray-900 mb-5 leading-snug">
              Beginnings — the cornerstone of each story!
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed mb-4">
              At Pawar Jewellers, a jewel is your testimony to generations, a memento of exceptional craftsmanship. Since 2005, Pawar Jewellers has been creating memories through our distinct collections and uncompromised quality.
            </p>
            <p className="text-gray-500 text-sm leading-relaxed mb-4">
              Our founder, Prakash Eknath Pawar, started with a simple belief: every person deserves jewellery that tells their story. Today, that belief drives everything we do.
            </p>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              From our humble shop in Rahimatpur Bajar Peth, Pawar Jewellers has become a trusted name, known for honesty, transparency, and timeless jewellery.
            </p>
            <Link to="/jewellery" className="inline-flex items-center gap-2 btn-primary text-sm">
              Explore Collection <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=300&fit=crop&q=80',
              'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=300&fit=crop&q=80',
              'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=300&fit=crop&q=80',
              'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=300&fit=crop&q=80',
            ].map((img, i) => (
              <div key={i} className="aspect-[4/3] rounded-sm overflow-hidden shadow-card">
                <img src={img} alt="Pawar Jewellers Collection" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-gray-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '21+', label: 'Years of Trust' },
            { value: '5 Lakh+', label: 'Happy Customers' },
            { value: '50,000+', label: 'Designs' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-4xl font-light text-violet-300 mb-2">{stat.value}</p>
              <p className="text-sm text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="section-title">Our Journey</h2>
          <p className="text-gray-500 text-sm mt-2">Milestones that shaped who we are today</p>
        </div>
        <div className="relative">
          {/* Center line */}
          <div className="hidden md:block absolute left-1/2 -translate-x-px top-0 bottom-0 w-px bg-gray-200" />
          <div className="space-y-8">
            {MILESTONES.map((m, i) => (
              <div key={m.year} className={`flex flex-col md:flex-row gap-6 md:gap-0 ${i % 2 === 0 ? '' : 'md:flex-row-reverse'}`}>
                <div className={`md:w-1/2 ${i % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
                  <div className={`border border-gray-100 rounded-sm p-5 shadow-card inline-block text-left ${i % 2 === 0 ? 'md:ml-auto' : ''} max-w-sm`}>
                    <span className="text-xs font-semibold text-violet-600 tracking-widest">{m.year}</span>
                    <h3 className="font-display text-lg text-gray-800 mt-1 mb-2">{m.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{m.desc}</p>
                  </div>
                </div>
                {/* Dot */}
                <div className="hidden md:flex items-start justify-center w-0 relative">
                  <div className="w-4 h-4 rounded-full bg-violet-600 border-4 border-white shadow absolute top-4 -translate-x-1/2" />
                </div>
                <div className="md:w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-gray-50 py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="section-title">Our Values</h2>
            <p className="text-gray-500 text-sm mt-2">The principles that guide everything we do</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {VALUES.map((v) => (
              <div key={v.title} className="bg-white border border-gray-100 rounded-sm p-6 shadow-card text-center">
                <div className="text-3xl mb-3">{v.icon}</div>
                <h3 className="font-display text-lg text-gray-800 mb-2">{v.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="section-title mb-4">Begin Your Story with Pawar Jewellers</h2>
        <p className="text-gray-500 text-sm mb-7 max-w-md mx-auto">
          Every piece of jewellery is a chapter in someone's story. Let us help you write yours.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/jewellery" className="btn-primary inline-flex items-center gap-2">
            Shop Now <ArrowRight size={14} />
          </Link>
          <Link to="/contact" className="btn-outline inline-flex items-center gap-2">
            Visit a Store <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
