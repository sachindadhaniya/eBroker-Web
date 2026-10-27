'use client';

import React, { useState, useEffect } from 'react';

/**
 * GlobalCurrencySwitcher - Global Multi-Currency Switcher for NRI & Domestic Users
 * Currencies: INR (₹), USD ($), GBP (£), CAD (C$), AED (AED), AUD (A$)
 */
const GlobalCurrencySwitcher = ({ onCurrencyChange, className = '' }) => {
    const [selectedCurrency, setSelectedCurrency] = useState('INR');
    const [isOpen, setIsOpen] = useState(false);

    const currencies = [
        { code: 'INR', symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳', rate: 1.0 },
        { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸', rate: 83.50 },
        { code: 'AED', symbol: 'AED', name: 'UAE Dirham', flag: '🇦🇪', rate: 22.74 },
        { code: 'GBP', symbol: '£', name: 'British Pound', flag: '🇬🇧', rate: 108.20 },
        { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦', rate: 61.30 },
        { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺', rate: 55.40 },
    ];

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('ebroker_selected_currency');
            if (saved) {
                setSelectedCurrency(saved);
            }
        }
    }, []);

    const handleSelect = (code) => {
        setSelectedCurrency(code);
        setIsOpen(false);
        if (typeof window !== 'undefined') {
            localStorage.setItem('ebroker_selected_currency', code);
            window.dispatchEvent(new CustomEvent('currency-changed', { detail: code }));
        }
        if (onCurrencyChange) {
            onCurrencyChange(code);
        }
    };

    const current = currencies.find(c => c.code === selectedCurrency) || currencies[0];

    return (
        <div className={`relative inline-block text-left ${className}`}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-800 shadow-sm transition"
            >
                <span>{current.flag}</span>
                <span>{current.code} ({current.symbol})</span>
                <span className="text-[10px] text-gray-400">▼</span>
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white shadow-xl border border-gray-100 py-1.5 z-50">
                    <div className="px-3 py-1 border-b border-gray-100 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Select Display Currency
                    </div>
                    {currencies.map(c => (
                        <button
                            key={c.code}
                            type="button"
                            onClick={() => handleSelect(c.code)}
                            className={`w-full px-3 py-2 flex items-center justify-between text-xs font-semibold hover:bg-gray-50 transition ${
                                selectedCurrency === c.code ? 'text-indigo-600 bg-indigo-50/60 font-bold' : 'text-gray-700'
                            }`}
                        >
                            <span className="flex items-center gap-2">
                                <span>{c.flag}</span>
                                <span>{c.name}</span>
                            </span>
                            <span className="text-gray-400 font-mono text-[11px]">{c.symbol}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default GlobalCurrencySwitcher;
