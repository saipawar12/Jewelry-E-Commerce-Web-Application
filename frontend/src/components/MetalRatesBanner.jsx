// components/MetalRatesBanner.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { getMetalRates } from '../api/index.js';

const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

function formatTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.toLocaleString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function MetalRatesBanner() {
  const [rates, setRates] = useState(null);
  const [error, setError] = useState(false);

  const fetchRates = useCallback(() => {
    getMetalRates()
      .then((r) => { setRates(r.data); setError(false); })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    fetchRates();
    const id = setInterval(fetchRates, REFRESH_INTERVAL);
    return () => clearInterval(id);
  }, [fetchRates]);

  if (error || !rates) return null;

  return (
    <div className="bg-gray-800 text-white text-xs">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        {/* Left — rates */}
        <div className="flex flex-wrap items-center gap-5">
          {/* Gold */}
          {rates.gold != null && (
            <div className="flex items-center gap-1.5">
              <span className="text-yellow-400 text-sm">●</span>
              <span className="text-gray-400">Gold</span>
              <span className="font-semibold text-yellow-300">
                ₹{Number(rates.gold).toLocaleString('en-IN')}
              </span>
              <span className="text-gray-500">/ 10gm</span>
            </div>
          )}
          {/* Silver */}
          {rates.silver != null && (
            <div className="flex items-center gap-1.5">
              <span className="text-gray-300 text-sm">●</span>
              <span className="text-gray-400">Silver</span>
              <span className="font-semibold text-gray-100">
                ₹{Number(rates.silver).toLocaleString('en-IN')}
              </span>
              <span className="text-gray-500">/ kg</span>
            </div>
          )}
          {/* Platinum */}
          {rates.platinum != null && (
            <div className="flex items-center gap-1.5">
              <span className="text-blue-300 text-sm">●</span>
              <span className="text-gray-400">Platinum</span>
              <span className="font-semibold text-blue-200">
                ₹{Number(rates.platinum).toLocaleString('en-IN')}
              </span>
              <span className="text-gray-500">/ gm</span>
            </div>
          )}
        </div>

        {/* Right — timestamp */}
        {rates.updated_at && (
          <div className="text-white text-[10px] hidden sm:block">
            Updated: {formatTime(rates.updated_at)}
          </div>
        )}
      </div>
    </div>
  );
}
