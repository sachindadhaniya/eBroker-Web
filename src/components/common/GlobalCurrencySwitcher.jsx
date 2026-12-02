'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { FaChevronDown } from 'react-icons/fa';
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
        <div ref={dropdownRef} className={`relative inline-block text-left ${className}`}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1 text-sm font-medium rounded-full bg-[#FFFFFF3D] px-2.5 py-1 text-white focus:outline-none hover:bg-[#FFFFFF52] transition-colors whitespace-nowrap"
            >
                <span>{current.code} ({current.symbol})</span>
                <FaChevronDown size={10} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full z-[9999] mt-2 w-[170px] rounded-md border border-gray-100 bg-white shadow-lg max-h-72 overflow-y-auto">
                    {currencies.map(c => (
                        <div
                            key={c.code}
                            onClick={() => handleSelect(c.code)}
                            className={`hover:primaryColor hover:primaryBorderColor group flex items-center justify-between cursor-pointer border-b-2 border-dashed px-3 py-2 text-sm transition-all duration-150 last:border-b-0 ${
                                selectedCurrency === c.code ? 'primaryColor font-semibold' : 'text-black'
                            }`}
                        >
                            <span className="transition-all duration-150 group-hover:ml-1.5 flex items-center gap-1.5 truncate">
                                <span>{c.flag}</span>
                                <span>{c.code}</span>
                            </span>
                            <span className="text-xs opacity-75 font-mono shrink-0">{c.symbol}</span>
                        </div>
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
