import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import NewBreadcrumb from '@/components/breadcrumb/NewBreadCrumb';
import api from '@/api/axiosMiddleware';
import { BiBuilding, BiMap, BiSearch, BiShieldQuarter, BiGroup } from 'react-icons/bi';
import { FaPhoneAlt, FaEnvelope, FaArrowRight } from 'react-icons/fa';
import { HiOutlineOfficeBuilding } from 'react-icons/hi';
import { useTranslation } from '@/components/context/TranslationContext';
import { resolveMediaUrl } from '@/utils/apiBase';

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        return { props: {} };
    };
}
export const getServerSideProps = serverSidePropsFunction;

export default function AgenciesDirectoryPage() {
    const t = useTranslation();
    const translate = (key, fallback) => (typeof t === 'function' ? t(key) : fallback) || fallback;
    const [agencies, setAgencies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [city, setCity] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [failedLogos, setFailedLogos] = useState({});

    const fetchAgencies = async (searchQuery = '', cityQuery = '', pageNum = 1) => {
        setLoading(true);
        try {
            const res = await api.get('v1/agencies', {
                params: {
                    search: searchQuery,
                    city: cityQuery,
                    page: pageNum,
                    limit: 12,
                }
            });
            if (res.data && !res.data.error) {
                setAgencies(res.data.data || []);
                setTotal(res.data.total || 0);
            }
        } catch (error) {
            console.error('Failed to fetch agencies:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAgencies(search, city, page);
        }, 300);
        return () => clearTimeout(timer);
    }, [search, city, page]);

    return (
        <Layout>
            <Head>
                <title>Top Real Estate Agencies & Brokerages | Square29 Marketplace</title>
                <meta
                    name="description"
                    content="Browse verified real estate agencies, certified commercial & residential brokerages, RERA-approved channel partners, and expert property consultants."
                />
            </Head>

            <NewBreadcrumb
                items={[
                    { label: translate("home", "Home"), href: "/" },
                    { label: translate("agencies", "Agencies"), href: "/agencies" },
                ]}
            />

            <div className="bg-gray-50/50 min-h-screen py-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header Banner */}
                    <div className="bg-gradient-to-r from-gray-900 via-purple-950 to-gray-900 rounded-3xl p-8 md:p-12 text-white shadow-xl relative overflow-hidden mb-10">
                        <div className="relative z-10 max-w-2xl">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-400/30 mb-4">
                                <BiShieldQuarter className="size-4" />
                                Certified Brokerage Network
                            </span>
                            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                                Verified Real Estate Agencies
                            </h1>
                            <p className="mt-3 text-sm md:text-base text-gray-300">
                                Connect with accredited real estate firms, RERA-licensed channel partners, and professional brokerage teams to buy, sell, or lease properties.
                            </p>

                            {/* Search and Filter Inputs */}
                            <div className="mt-6 flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                    <BiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
                                    <input
                                        type="text"
                                        placeholder="Search by agency name or RERA number..."
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value);
                                            setPage(1);
                                        }}
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm"
                                    />
                                </div>
                                <div className="relative sm:w-60">
                                    <BiMap className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
                                    <input
                                        type="text"
                                        placeholder="Filter by city / area..."
                                        value={city}
                                        onChange={(e) => {
                                            setCity(e.target.value);
                                            setPage(1);
                                        }}
                                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Decorative Background */}
                        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none hidden md:flex items-center justify-center">
                            <HiOutlineOfficeBuilding className="size-80 text-white" />
                        </div>
                    </div>

                    {/* Count & Onboarding CTA */}
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm font-semibold text-gray-700">
                            Showing <span className="font-bold text-gray-900">{agencies.length}</span> of {total} Brokerages
                        </p>
                        <Link
                            href="/become-agency"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 hover:text-purple-800 transition"
                        >
                            <span>Are you an Agency? Scale Your Firm</span>
                            <FaArrowRight className="size-3" />
                        </Link>
                    </div>

                    {/* Loading State */}
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map((idx) => (
                                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 animate-pulse">
                                    <div className="h-16 w-16 bg-gray-200 rounded-xl mb-4" />
                                    <div className="h-5 bg-gray-200 rounded w-2/3 mb-2" />
                                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
                                    <div className="h-10 bg-gray-200 rounded" />
                                </div>
                            ))}
                        </div>
                    ) : agencies.length === 0 ? (
                        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm max-w-md mx-auto">
                            <HiOutlineOfficeBuilding className="size-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-800">No Agencies Found</h3>
                            <p className="text-xs text-gray-500 mt-1">Try modifying your search query or location filter.</p>
                            <button
                                onClick={() => { setSearch(''); setCity(''); }}
                                className="mt-4 px-4 py-2 bg-purple-600 text-white text-xs font-semibold rounded-lg hover:bg-purple-700 transition"
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        /* Agencies Grid */
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {agencies.map((agency) => {
                                const slug = agency.slug || agency.id;
                                return (
                                    <div
                                        key={agency.id}
                                        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                                    >
                                        <div>
                                            {/* Top Row: Logo & Badges */}
                                            <div className="flex items-start justify-between gap-4 mb-4">
                                                <div className="w-16 h-16 rounded-2xl bg-purple-50 border border-purple-100 p-2 flex items-center justify-center overflow-hidden shrink-0">
                                                    {agency.logo && !failedLogos[agency.id] ? (
                                                        <Image
                                                            src={resolveMediaUrl(agency.logo)}
                                                            alt={agency.name || 'Agency'}
                                                            width={64}
                                                            height={64}
                                                            unoptimized
                                                            className="w-full h-full object-contain"
                                                            onError={() => setFailedLogos((prev) => ({ ...prev, [agency.id]: true }))}
                                                        />
                                                    ) : (
                                                        <HiOutlineOfficeBuilding className="size-8 text-purple-600" />
                                                    )}
                                                </div>

                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                    <BiShieldQuarter className="size-3" />
                                                    Verified Broker
                                                </span>
                                            </div>

                                            {/* Agency Title & Info */}
                                            <h2 className="text-base font-bold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-1">
                                                {agency.name}
                                            </h2>

                                            {agency.rera_number && (
                                                <p className="text-[11px] font-mono text-gray-500 mt-0.5">
                                                    RERA: {agency.rera_number}
                                                </p>
                                            )}

                                            {agency.address && (
                                                <p className="text-xs text-gray-500 mt-2 flex items-start gap-1 line-clamp-1">
                                                    <BiMap className="size-3.5 shrink-0 text-gray-400 mt-0.5" />
                                                    <span>{agency.address}</span>
                                                </p>
                                            )}

                                            <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                                                {agency.about || "Accredited real estate advisory and brokerage firm specializing in premier residential and commercial inventory."}
                                            </p>

                                            {/* Team & Listings Highlights */}
                                            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-gray-100 text-center">
                                                <div className="bg-gray-50 rounded-lg p-2">
                                                    <span className="text-[10px] font-semibold text-gray-500 uppercase block">Affiliated Agents</span>
                                                    <span className="text-xs font-bold text-gray-800 flex items-center justify-center gap-1">
                                                        <BiGroup className="size-3.5 text-purple-600" />
                                                        {agency.agents_count ?? 0}
                                                    </span>
                                                </div>
                                                <div className="bg-purple-50/60 rounded-lg p-2">
                                                    <span className="text-[10px] font-semibold text-purple-600 uppercase block">Active Listings</span>
                                                    <span className="text-xs font-bold text-purple-900 flex items-center justify-center gap-1">
                                                        <BiBuilding className="size-3.5 text-purple-600" />
                                                        {agency.properties_count ?? agency.used_pooled_listings ?? 0}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Button */}
                                        <div className="mt-5 pt-3 border-t border-gray-100 flex items-center gap-2">
                                            <Link
                                                href={`/agencies/${slug}`}
                                                className="flex-1 py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-purple-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                                            >
                                                <span>View Agency & Team</span>
                                                <FaArrowRight className="size-3" />
                                            </Link>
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
