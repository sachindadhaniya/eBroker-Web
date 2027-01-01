'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { FaChevronDown } from 'react-icons/fa';
import { portalGet } from '@/api/portalApi';

/**
 * GlobalCurrencySwitcher - Dynamic Multi-Currency Switcher
 * Pulls live exchange rates from backend API and defaults to Admin's configured currency.
 */
const CURRENCY_RATES_TTL_MS = 10 * 60 * 1000;
let _cachedCurrencyRates = null;
let _cachedCurrencyRatesAt = 0;
let _inflightCurrencyRates = null;

function fetchCurrencyRatesShared() {
    if (_cachedCurrencyRates && Date.now() - _cachedCurrencyRatesAt < CURRENCY_RATES_TTL_MS) {
        return Promise.resolve(_cachedCurrencyRates);
    }
    if (_inflightCurrencyRates) {
        return _inflightCurrencyRates;
    }
    _inflightCurrencyRates = portalGet('nri/currency-rates')
        .then((res) => {
            _cachedCurrencyRates = res;
            _cachedCurrencyRatesAt = Date.now();
            return res;
        })
        .finally(() => {
            _inflightCurrencyRates = null;
        });
    return _inflightCurrencyRates;
}

const GlobalCurrencySwitcher = ({ onCurrencyChange, className = '' }) => {
    const systemSettings = useSelector((state) => state?.WebSetting?.data);
    const defaultAdminCode = systemSettings?.currency_code || 'INR';
    const defaultAdminSymbol = systemSettings?.currency_symbol || '₹';

    const [selectedCurrency, setSelectedCurrency] = useState(defaultAdminCode);
    const [currencies, setCurrencies] = useState([
        { code: defaultAdminCode, symbol: defaultAdminSymbol, name: 'Default Currency', flag: '🌐', rate: 1.0 },
    ]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await fetchCurrencyRatesShared();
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
        <div ref={dropdownRef} className={`relative inline-block text-start ${className}`}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1 text-sm font-medium rounded-xl bg-white/20 px-2.5 py-1 text-white hover:bg-white/30 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <span>{current.code} ({current.symbol})</span>
                <FaChevronDown size={10} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute end-0 top-full z-[9999] mt-2 w-[176px] rounded-2xl border border-border bg-popover text-popover-foreground shadow-card max-h-72 overflow-y-auto py-1">
                    {currencies.map(c => (
                        <button
                            type="button"
                            key={c.code}
                            onClick={() => handleSelect(c.code)}
                            className={`w-full text-start hover:bg-muted hover:text-primary group flex items-center justify-between cursor-pointer border-b border-dashed border-border/60 px-3 py-2 text-sm transition-all duration-150 last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                selectedCurrency === c.code ? 'text-primary font-semibold bg-primary/5' : 'text-foreground'
                            }`}
                        >
                            <span className="transition-all duration-150 group-hover:ms-1.5 flex items-center gap-1.5 truncate">
                                <span>{c.flag}</span>
                                <span>{c.code}</span>
                            </span>
                            <span className="text-xs text-muted-foreground font-mono shrink-0">{c.symbol}</span>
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
