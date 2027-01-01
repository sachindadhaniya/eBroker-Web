import React, { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import NewBreadcrumb from '@/components/breadcrumb/NewBreadCrumb';
import BankAuctionsHubCard from '@/components/auctions/BankAuctionsHubCard';
import api from '@/api/axiosMiddleware';
import { BiBuildingHouse, BiMap, BiSearch, BiFilterAlt, BiShieldQuarter } from 'react-icons/bi';
import { FaLandmark, FaPercent, FaGavel } from 'react-icons/fa';
import { useTranslation } from '@/components/context/TranslationContext';

export default function BankAuctionsPage() {
    const router = useRouter();
    const t = useTranslation();
    const translate = (key, fallback) => (typeof t === 'function' ? t(key) : fallback) || fallback;

    const [auctions, setAuctions] = useState([]);
    const [bankOptions, setBankOptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [city, setCity] = useState('');
    const [bankName, setBankName] = useState('');
    const [propertyType, setPropertyType] = useState('');
    const [sortBy, setSortBy] = useState('soonest_auction');

    useEffect(() => {
        if (!router.isReady) return;
        if (typeof router.query.city === 'string') setCity(router.query.city);
        if (typeof router.query.property_type === 'string') setPropertyType(router.query.property_type);
    }, [router.isReady, router.query.city, router.query.property_type]);

    const fetchAuctions = async () => {
        setLoading(true);
        try {
            const res = await api.get('v1/bank-auctions', {
                params: {
                    city: city || undefined,
                    bank_name: bankName || undefined,
                    property_type: propertyType || undefined,
                }
            });
            if (res.data && !res.data.error) {
                const list = res.data.auctions?.data || res.data.auctions || [];
                setAuctions(list);
                setBankOptions((prev) => {
                    const merged = new Set(prev);
                    list.forEach((a) => {
                        const name = typeof a?.bank_name === 'string' ? a.bank_name.trim() : '';
                        if (name) merged.add(name);
                    });
                    return Array.from(merged).sort((a, b) => a.localeCompare(b));
                });
            } else {
                setAuctions([]);
            }
        } catch (error) {
            console.error('Failed to fetch bank auctions:', error);
            setAuctions([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAuctions();
    }, [city, bankName, propertyType]);

    const sortedAuctions = useMemo(() => {
        const list = [...auctions];
        const getDiscount = (a) => {
            if (a.discount_pct_vs_market) return Number(a.discount_pct_vs_market);
            const mv = Number(a.estimated_market_value || 0);
            const rp = Number(a.reserve_price || 0);
            return mv > rp && mv > 0 ? ((mv - rp) / mv) * 100 : 0;
        };

        if (sortBy === 'lowest_reserve') {
            list.sort((a, b) => Number(a.reserve_price || 0) - Number(b.reserve_price || 0));
        } else if (sortBy === 'highest_discount') {
            list.sort((a, b) => getDiscount(b) - getDiscount(a));
        } else {
            list.sort((a, b) => {
                const ta = a.auction_start_datetime ? new Date(a.auction_start_datetime).getTime() : Number.MAX_SAFE_INTEGER;
                const tb = b.auction_start_datetime ? new Date(b.auction_start_datetime).getTime() : Number.MAX_SAFE_INTEGER;
                return ta - tb;
            });
        }
        return list;
    }, [auctions, sortBy]);

    return (
        <Layout>
            <Head>
                <title>SARFAESI Bank Auction Hub | Square29 Marketplace</title>
                <meta
                    name="description"
                    content="Browse verified SARFAESI bank auction properties, foreclosures, and distressed assets from SBI, HDFC, ICICI, Bank of Baroda at 20% to 40% below market value."
                />
            </Head>

            <NewBreadcrumb
                items={[
                    { label: 'Bank Auction Hub', href: '/bank-auctions' },
                ]}
            />

            {/* Header Banner */}
            <div className="bg-white text-slate-900 py-10 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
                <div className="max-w-6xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
                        <FaGavel className="text-amber-600" /> SARFAESI Act, 2002 Bank Foreclosures
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-4 text-slate-900">
                        SARFAESI <span className="text-indigo-600">Bank Auction</span> Hub
                    </h1>
                    <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
                        Discover verified bank-seized distressed properties, foreclosures, and direct auctions from India&apos;s leading PSU and Private banks at 20% to 40% below market value with transparent EMD deadlines.
                    </p>

                    {/* Filter Bar */}
                    <div className="mt-8 bg-slate-50 rounded-2xl p-4 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="text-xs text-slate-600 font-semibold mb-1 block">City / Location</label>
                            <input
                                type="text"
                                placeholder="e.g. Ahmedabad, Mumbai..."
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="text-xs text-slate-600 font-semibold mb-1 block">Bank Name</label>
                            <select
                                value={bankName}
                                onChange={(e) => setBankName(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="">All Banks</option>
                                {bankOptions.map((name) => (
                                    <option key={name} value={name}>{name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="text-xs text-slate-600 font-semibold mb-1 block">Asset Type</label>
                            <select
                                value={propertyType}
                                onChange={(e) => setPropertyType(e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="">All Asset Types</option>
                                <option value="Residential">Residential Flats / Bungalows</option>
                                <option value="Commercial">Commercial Offices / Shops</option>
                                <option value="Industrial">Industrial Plots & Sheds</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Auction Listings Grid */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900">Active Bank Auctions</h2>
                        <p className="text-sm text-gray-500">Live auctions with pending EMD submission windows</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            aria-label="Sort bank auctions"
                            className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        >
                            <option value="soonest_auction">Sort: Soonest Auction Date</option>
                            <option value="lowest_reserve">Sort: Lowest Reserve Price</option>
                            <option value="highest_discount">Sort: Highest Discount vs Market</option>
                        </select>
                        <span className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                            {sortedAuctions.length} Properties Listed
                        </span>
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-96 rounded-2xl bg-gray-100 animate-pulse" />
                        ))}
                    </div>
                ) : sortedAuctions.length === 0 ? (
                    <div className="text-center py-16 bg-gray-50 rounded-3xl border border-gray-200">
                        <FaLandmark className="mx-auto text-4xl text-gray-400 mb-3" />
                        <h3 className="text-lg font-bold text-gray-900 mb-1">No Auctions Found</h3>
                        <p className="text-sm text-gray-500">Try adjusting your city or bank filter.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {sortedAuctions.map((auction) => (
                            <BankAuctionsHubCard key={auction.id} auction={auction} />
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
}

