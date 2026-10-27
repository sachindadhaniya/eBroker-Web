'use client';

import React, { useState } from 'react';

/**
 * HomeownerValueVaultCard - "Track My Home Value" Vault Card
 * Tracks monthly valuation appreciation trends, gross rental yield estimate,
 * and allows toggling "Open to Direct Buyer Offers" with minimum price threshold.
 */
const HomeownerValueVaultCard = ({ asset, onOffersToggle }) => {
    const [isOpenToOffers, setIsOpenToOffers] = useState(asset?.open_to_direct_buyer_offers || false);
    const [minOffer, setMinOffer] = useState(asset?.minimum_acceptable_offer || asset?.current_estimated_valuation || 0);
    const [isSaving, setIsSaving] = useState(false);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [buyerOfferAmount, setBuyerOfferAmount] = useState('');
    const [offerStatus, setOfferStatus] = useState(null);

    if (!asset) return null;

    const appreciationAmount = Math.max(0, asset.current_estimated_valuation - asset.original_purchase_price);

    const handleToggleOffers = async (e) => {
        const nextVal = e.target.checked;
        setIsOpenToOffers(nextVal);
        setIsSaving(true);
        try {
            const res = await fetch(`/api/v1/home-vault/${asset.id}/toggle-direct-offers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    open_to_direct_buyer_offers: nextVal,
                    minimum_acceptable_offer: nextVal ? minOffer : null
                })
            });
            const data = await res.json();
            if (onOffersToggle && !data.error) {
                onOffersToggle(data.asset);
            }
        } catch (err) {
            console.error('Failed to toggle offers:', err);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDirectOfferSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/v1/home-vault/${asset.id}/submit-offer`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ offered_amount: Number(buyerOfferAmount) })
            });
            const data = await res.json();
            if (!data.error) {
                setOfferStatus({ success: true, message: data.message });
            } else {
                setOfferStatus({ success: false, message: data.message });
            }
        } catch (err) {
            setOfferStatus({ success: false, message: err.message });
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-cyan-950 p-5 text-white">
                <div className="flex justify-between items-start">
                    <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-400/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                            Verified Home Vault Asset
                        </span>
                        <h3 className="text-lg font-bold mt-1 text-white">
                            Unit {asset.unit_number}, {asset.society_or_project_name}
                        </h3>
                        <p className="text-xs text-emerald-200 mt-0.5">
                            {asset.locality}, {asset.city} • {asset.super_builtup_sqft} Sq.Ft.
                        </p>
                    </div>

                    <div className="text-right">
                        <span className="text-xs text-emerald-200 block">Purchase ({asset.purchase_year})</span>
                        <span className="text-xs font-semibold text-white">
                            ₹ {Number(asset.original_purchase_price).toLocaleString('en-IN')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Valuation & Appreciation Metric */}
            <div className="p-5">
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-100">
                    <div>
                        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
                            Current Estimated Valuation
                        </span>
                        <p className="text-xl font-black text-gray-900 mt-0.5">
                            ₹ {Number(asset.current_estimated_valuation).toLocaleString('en-IN')}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-xs font-bold text-emerald-600">
                            <span>▲ +{asset.valuation_trend_pct}%</span>
                            <span className="font-normal text-gray-500">
                                (+₹{Number(appreciationAmount).toLocaleString('en-IN')})
                            </span>
                        </div>
                    </div>

                    <div>
                        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
                            Monthly Rental Yield
                        </span>
                        <p className="text-xl font-black text-teal-800 mt-0.5">
                            ₹ {Number(asset.monthly_rental_estimate).toLocaleString('en-IN')}
                            <span className="text-xs font-medium text-gray-500"> /mo</span>
                        </p>
                        <span className="text-[11px] text-gray-400 block mt-1">
                            Gross Yield ~3.2% p.a.
                        </span>
                    </div>
                </div>

                {/* Direct Buyer Offers Toggle */}
                <div className="mt-4 p-4 bg-teal-50/60 rounded-xl border border-teal-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-xs font-bold text-teal-950">
                                Open to Direct Buyer Offers
                            </h4>
                            <p className="text-[11px] text-teal-700 mt-0.5">
                                Allow pre-qualified buyers to submit offers without broker spam.
                            </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={isOpenToOffers}
                                disabled={isSaving}
                                onChange={handleToggleOffers}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                        </label>
                    </div>

                    {isOpenToOffers && (
                        <div className="mt-3 pt-3 border-t border-teal-200/60 flex items-center justify-between text-xs">
                            <span className="text-teal-900 font-medium">Minimum Acceptable Offer:</span>
                            <div className="flex items-center gap-1 font-bold text-teal-950">
                                <span>₹</span>
                                <input
                                    type="number"
                                    className="w-28 px-2 py-1 text-xs border border-teal-300 rounded-lg text-right font-bold bg-white"
                                    value={minOffer}
                                    onChange={(e) => setMinOffer(Number(e.target.value))}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Inquiry Count & Offer CTA */}
                <div className="mt-4 flex justify-between items-center text-xs">
                    <span className="text-gray-500">
                        Received <strong className="text-gray-900">{asset.inquiries_received_count || 0}</strong> direct offers
                    </span>

                    {isOpenToOffers && (
                        <button
                            type="button"
                            onClick={() => setShowOfferModal(true)}
                            className="px-3 py-1.5 bg-teal-700 text-white font-bold rounded-lg hover:bg-teal-800 transition"
                        >
                            Make Direct Offer
                        </button>
                    )}
                </div>

                {/* Direct Offer Modal (Simulated) */}
                {showOfferModal && (
                    <div className="mt-4 p-4 border border-teal-300 bg-white rounded-xl shadow-inner">
                        <h5 className="font-bold text-xs text-gray-800 mb-2">Submit Verified Buyer Offer</h5>
                        {offerStatus ? (
                            <div className={`p-2 rounded text-xs mb-2 ${offerStatus.success ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
                                {offerStatus.message}
                            </div>
                        ) : (
                            <form onSubmit={handleDirectOfferSubmit} className="space-y-2">
                                <input
                                    type="number"
                                    placeholder={`Offer Amount (Min ₹${Number(asset.minimum_acceptable_offer || 0).toLocaleString('en-IN')})`}
                                    value={buyerOfferAmount}
                                    onChange={(e) => setBuyerOfferAmount(e.target.value)}
                                    className="w-full px-3 py-1.5 border rounded-lg text-xs"
                                    required
                                />
                                <div className="flex gap-2">
                                    <button
                                        type="submit"
                                        className="flex-1 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold"
                                    >
                                        Submit Offer
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setShowOfferModal(false); setOfferStatus(null); }}
                                        className="px-3 py-1.5 border rounded-lg text-xs text-gray-600"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HomeownerValueVaultCard;
