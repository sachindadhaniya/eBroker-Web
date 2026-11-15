import React, { useState, useEffect } from 'react';

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'INR (₹)', rate: 1.0 },
  { code: 'USD', symbol: '$', label: 'USD ($)', rate: 0.012 },
  { code: 'AED', symbol: 'AED', label: 'AED (د.إ)', rate: 0.044 },
  { code: 'GBP', symbol: '£', label: 'GBP (£)', rate: 0.0095 },
  { code: 'EUR', symbol: '€', label: 'EUR (€)', rate: 0.011 },
];

export default function CurrencySwitcher() {
  const [selectedCurrency, setSelectedCurrency] = useState('INR');

  useEffect(() => {
    const saved = localStorage.getItem('ebroker_currency');
    if (saved) {
      setSelectedCurrency(saved);
    }
  }, []);

  const handleChange = (e) => {
    const newCode = e.target.value;
    setSelectedCurrency(newCode);
    localStorage.setItem('ebroker_currency', newCode);
    window.dispatchEvent(new CustomEvent('ebroker:currency_changed', { detail: newCode }));
  };

  return (
    <div className="relative inline-block text-left">
      <select
        value={selectedCurrency}
        onChange={handleChange}
        aria-label="Select Currency"
        className="rounded-lg border border-gray-200 bg-white/90 px-2.5 py-1 text-xs font-semibold text-gray-700 shadow-sm hover:border-emerald-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
      >
        {CURRENCIES.map((curr) => (
          <option key={curr.code} value={curr.code}>
            {curr.label}
          </option>
        ))}
      </select>
    </div>
  );
}
