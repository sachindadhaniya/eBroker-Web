'use client';

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { portalGet } from '@/api/portalApi';

/**
 * GlobalCurrencySwitcher - Dynamic Multi-Currency Switcher
 * Pulls live exchange rates from backend API and defaults to Admin's configured currency.
 */
const GlobalCurrencySwitcher = ({ onCurrencyChange, className = '' }) => {
    const systemSettings = useSelector((state) => state?.WebSetting?.data);
    const defaultAdminCode = systemSettings?.currency_code || 'INR';
    const defaultAdminSymbol = systemSettings?.currency_symbol || '₹';

    const [selectedCurrency, setSelectedCurrency] = useState(defaultAdminCode);
    const [currencies, setCurrencies] = useState([
        { code: defaultAdminCode, symbol: defaultAdminSymbol, name: 'Default Currency', flag: '🌐', rate: 1.0 },
    ]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await portalGet('nri/currency-rates');
                const list = res?.currencies || res?.data?.currencies || (Array.isArray(res) ? res : []);
                if (mounted && Array.isArray(list) && list.length > 0) {
                    const mapped = list.map(c => ({
                        code: c.code,
                        symbol: c.symbol,
                        name: c.name,
                        flag: getCurrencyFlag(c.code),
                        rate: Number(c.rate_to_inr || 1.0),
                    }));

                    // Ensure admin base currency is present
                    const hasBase = mapped.some(c => c.code === defaultAdminCode);
                    if (!hasBase) {
                        mapped.unshift({
                            code: defaultAdminCode,
                            symbol: defaultAdminSymbol,
                            name: 'Default Currency',
                            flag: getCurrencyFlag(defaultAdminCode),
                            rate: 1.0,
                        });
                    }
                    setCurrencies(mapped);
                }
            } catch (err) {
                console.warn('Could not load dynamic currency rates:', err);
            }
        })();

        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('ebroker_selected_currency');
            if (saved) {
                setSelectedCurrency(saved);
            } else {
                setSelectedCurrency(defaultAdminCode);
            }
        }

        return () => { mounted = false; };
    }, [defaultAdminCode, defaultAdminSymbol]);

    const handleSelect = (code) => {
        const curr = currencies.find(c => c.code === code) || { code, symbol: defaultAdminSymbol, rate: 1.0 };
        setSelectedCurrency(code);
        setIsOpen(false);
        if (typeof window !== 'undefined') {
            localStorage.setItem('ebroker_selected_currency', code);
            localStorage.setItem('ebroker_currency_data', JSON.stringify({
                code: curr.code,
                symbol: curr.symbol,
                rate: curr.rate,
            }));
            window.dispatchEvent(new CustomEvent('currency-changed', { detail: code }));
            window.dispatchEvent(new CustomEvent('ebroker:currency_changed', { detail: code }));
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
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white shadow-xl border border-gray-100 py-1.5 z-50 max-h-72 overflow-y-auto">
                    <div className="px-3 py-1.5 border-b border-gray-100 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Multi-Currency Switcher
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

function getCurrencyFlag(code) {
    const flags = {
        INR: '🇮🇳',
        USD: '🇺🇸',
        AED: '🇦🇪',
        GBP: '🇬🇧',
        CAD: '🇨🇦',
        AUD: '🇦🇺',
        EUR: '🇪🇺',
        SGD: '🇸🇬',
    };
    return flags[code] || '🌐';
}

export default GlobalCurrencySwitcher;
