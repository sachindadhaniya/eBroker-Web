import React, { useState, useEffect } from 'react';

// Fallback rates expressed as INR per 1 unit of foreign currency (matches backend rate_to_inr).
export const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'INR (₹)', rate: 1.0 },
  { code: 'USD', symbol: '$', label: 'USD ($)', rate: 83.5 },
  { code: 'AED', symbol: 'AED', label: 'AED (د.إ)', rate: 22.74 },
  { code: 'GBP', symbol: '£', label: 'GBP (£)', rate: 108.2 },
  { code: 'EUR', symbol: '€', label: 'EUR (€)', rate: 90.1 },
];

export default function CurrencySwitcher() {
  const [selectedCurrency, setSelectedCurrency] = useState('INR');

  useEffect(() => {
    const saved =
      localStorage.getItem('ebroker_selected_currency') ||
      localStorage.getItem('ebroker_currency');
    if (saved) {
      setSelectedCurrency(saved);
    }
  }, []);

  const handleChange = (e) => {
    const newCode = e.target.value;
    const curr = CURRENCIES.find((c) => c.code === newCode) || CURRENCIES[0];
    setSelectedCurrency(newCode);
    localStorage.setItem('ebroker_currency', newCode);
    localStorage.setItem('ebroker_selected_currency', newCode);
    localStorage.setItem(
      'ebroker_currency_data',
      JSON.stringify({ code: curr.code, symbol: curr.symbol, rate: curr.rate })
    );
    window.dispatchEvent(new CustomEvent('currency-changed', { detail: newCode }));
    window.dispatchEvent(new CustomEvent('ebroker:currency_changed', { detail: newCode }));
  };

  return (
    <div className="relative inline-block text-left">
      <select
        value={selectedCurrency}
        onChange={handleChange}
        aria-label="Select Currency"
        className="rounded-lg border border-border bg-background/95 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm hover:border-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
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
