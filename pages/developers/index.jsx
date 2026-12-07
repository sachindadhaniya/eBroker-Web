import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import NewBreadcrumb from '@/components/breadcrumb/NewBreadCrumb';
import api from '@/api/axiosMiddleware';
import { BiBuildingHouse, BiMap, BiSearch, BiCalendar, BiShieldQuarter } from 'react-icons/bi';
import { FaPhoneAlt, FaEnvelope, FaGlobe, FaArrowRight } from 'react-icons/fa';
import { useTranslation } from '@/components/context/TranslationContext';
import { resolveMediaUrl } from '@/utils/apiBase';

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        return { props: {} };
    };
}
export const getServerSideProps = serverSidePropsFunction;

export default function DevelopersDirectoryPage() {
    const t = useTranslation();
    const translate = (key, fallback) => (typeof t === 'function' ? t(key) : fallback) || fallback;
    const [developers, setDevelopers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [city, setCity] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [failedMedia, setFailedMedia] = useState({});

    const fetchDevelopers = async (searchQuery = '', cityQuery = '', pageNum = 1) => {
        setLoading(true);
        try {
            const res = await api.get('v1/developers', {
                params: {
                    search: searchQuery,
                    city: cityQuery,
                    page: pageNum,
                    limit: 12,
                }
            });
            if (res.data && !res.data.error) {
                setDevelopers(res.data.data || []);
                setTotal(res.data.total || 0);
            }
        } catch (error) {
            console.error('Failed to fetch developers:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchDevelopers(search, city, page);
        }, 300);
        return () => clearTimeout(timer);
    }, [search, city, page]);

    return (
        <Layout>
            <Head>
                <title>Top Builders & Developers | Square29 Marketplace</title>
                <meta
                    name="description"
                    content="Discover India's premier Tier-1 real estate builders, RERA-approved developers, new township launches, and master-planned residential communities."
                />
            </Head>

            <NewBreadcrumb
                items={[
                    { label: translate("home", "Home"), href: "/" },
                    { label: translate("developers", "Developers"), href: "/developers" },
                ]}
            />

            <div className="bg-gray-50/50 min-h-screen py-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header Banner */}
                    <div className="bg-gradient-to-r from-gray-900 via-blue-950 to-gray-900 rounded-3xl p-8 md:p-12 text-white shadow-xl relative overflow-hidden mb-10">
                        <div className="relative z-10 max-w-2xl">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-4">
                                <BiShieldQuarter className="size-4" />
                                RERA Verified Developer Network
                            </span>
                            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                                Top Real Estate Builders & Developers
                            </h1>
                            <p className="mt-3 text-sm md:text-base text-gray-300">
                                Explore certified construction groups, review verified RERA credentials, and explore ongoing, upcoming, and ready-to-move projects.
                            </p>

                            {/* Search and Filter Inputs */}
                            <div className="mt-6 flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                    <BiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
                                    <input
                                        type="text"
                                        placeholder="Search by builder or group name..."
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value);
                                            setPage(1);
                                        }}
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                                    />
                                </div>
                                <div className="relative sm:w-60">
                                    <BiMap className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
                                    <input
                                        type="text"
                                        placeholder="Filter by city..."
                                        value={city}
                                        onChange={(e) => {
                                            setCity(e.target.value);
                                            setPage(1);
                                        }}
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Background Decorative Element */}
                        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none hidden md:flex items-center justify-center">
                            <BiBuildingHouse className="size-80 text-white" />
                        </div>
                    </div>

                    {/* Developer Count Bar */}
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm font-semibold text-gray-700">
                            Showing <span className="font-bold text-gray-900">{developers.length}</span> of {total} Developers
                        </p>
                        <Link
                            href="/become-builder"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
                        >
                            <span>Are you a Builder? Register Your Firm</span>
                            <FaArrowRight className="size-3" />
                        </Link>
                    </div>

                    {/* Loading State */}
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map((idx) => (
                                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 animate-pulse">
                                    <div className="h-36 bg-gray-200 rounded-xl mb-4" />
                                    <div className="h-5 bg-gray-200 rounded w-2/3 mb-2" />
                                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
                                    <div className="h-8 bg-gray-200 rounded" />
                                </div>
                            ))}
                        </div>
                    ) : developers.length === 0 ? (
                        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm max-w-md mx-auto">
                            <BiBuildingHouse className="size-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-800">No Developers Found</h3>
                            <p className="text-xs text-gray-500 mt-1">Try adjusting your search criteria or city filter.</p>
                            <button
                                onClick={() => { setSearch(''); setCity(''); }}
                                className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition"
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        /* Developers Grid */
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {developers.map((dev) => {
                                const slug = dev.slug || dev.id;
                                return (
                                    <div
                                        key={dev.id}
                                        className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col group"
                                    >
                                        {/* Cover Image */}
                                        <div className="h-32 bg-gray-100 relative overflow-hidden">
                                            {dev.cover_image && !failedMedia[`cover-${dev.id}`] ? (
                                                <Image
                                                    src={resolveMediaUrl(dev.cover_image)}
                                                    alt={dev.company_name || 'Developer cover'}
                                                    fill
                                                    unoptimized
                                                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                                                    onError={() => setFailedMedia((prev) => ({ ...prev, [`cover-${dev.id}`]: true }))}
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-r from-blue-900 to-indigo-900 flex items-center justify-center">
                                                    <BiBuildingHouse className="size-12 text-white/30" />
                                                </div>
                                            )}
                                            {/* RERA Badge */}
                                            {dev.rera_number && (
                                                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-700 shadow-sm border border-emerald-100 flex items-center gap-1">
                                                    <BiShieldQuarter className="size-3" />
                                                    RERA Registered
                                                </div>
                                            )}
                                        </div>

                                        {/* Logo & Basic Info */}
                                        <div className="px-5 pt-0 pb-5 flex-1 flex flex-col relative">
                                            {/* Floating Logo */}
                                            <div className="-mt-9 mb-3 w-16 h-16 rounded-xl bg-white border-2 border-white shadow-md p-1.5 flex items-center justify-center overflow-hidden shrink-0">
                                                {dev.logo && !failedMedia[`logo-${dev.id}`] ? (
                                                    <Image
                                                        src={resolveMediaUrl(dev.logo)}
                                                        alt={dev.company_name || 'Developer logo'}
                                                        width={64}
                                                        height={64}
                                                        unoptimized
                                                        className="w-full h-full object-contain"
                                                        onError={() => setFailedMedia((prev) => ({ ...prev, [`logo-${dev.id}`]: true }))}
                                                    />
                                                ) : (
                                                    <BiBuildingHouse className="size-8 text-blue-600" />
                                                )}
                                            </div>

                                            <h2 className="text-base font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                                                {dev.company_name}
                                            </h2>

                                            {dev.office_address && (
                                                <p className="text-xs text-gray-500 mt-1 flex items-start gap-1 line-clamp-1">
                                                    <BiMap className="size-3.5 shrink-0 text-gray-400 mt-0.5" />
                                                    <span>{dev.office_address}</span>
                                                </p>
                                            )}

                                            <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                                                {dev.about || "Prominent real estate development firm committed to architectural excellence and punctual project deliveries."}
                                            </p>

                                            {/* Key Metrics / Highlights */}
                                            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-gray-100 text-center">
                                                <div className="bg-gray-50 rounded-lg p-2">
                                                    <span className="text-[10px] font-semibold text-gray-500 uppercase block">Established</span>
                                                    <span className="text-xs font-bold text-gray-800">{dev.established_year || "1990+"}</span>
                                                </div>
                                                <div className="bg-blue-50/60 rounded-lg p-2">
                                                    <span className="text-[10px] font-semibold text-blue-600 uppercase block">Trust Score</span>
                                                    <span className="text-xs font-bold text-blue-900">{dev.trust_score > 0 ? `${dev.trust_score}%` : "Top Rated"}</span>
                                                </div>
                                            </div>

                                            {/* Action Button */}
                                            <div className="mt-4 pt-2">
                                                <Link
                                                    href={`/developer/${slug}`}
                                                    className="w-full py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-blue-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                                                >
                                                    <span>View Projects & Profile</span>
                                                    <FaArrowRight className="size-3" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
