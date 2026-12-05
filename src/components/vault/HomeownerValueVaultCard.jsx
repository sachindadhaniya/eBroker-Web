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
        <div className="bg-card text-card-foreground rounded-2xl shadow-card border border-border overflow-hidden hover:shadow-card-hover transition-all">
            {/* Header */}
            <div className="bg-primary p-5 text-primary-foreground">
                <div className="flex justify-between items-start">
                    <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider bg-success/20 text-success px-2.5 py-0.5 rounded-full border border-success/30">
                            Verified Home Vault Asset
                        </span>
                        <h3 className="text-lg font-bold mt-1 text-primary-foreground">
                            Unit {asset.unit_number}, {asset.society_or_project_name}
                        </h3>
                        <p className="text-xs text-primary-foreground/80 mt-0.5">
                            {asset.locality}, {asset.city} • {asset.super_builtup_sqft} Sq.Ft.
                        </p>
                    </div>

                    <div className="text-end">
                        <span className="text-xs text-primary-foreground/80 block">Purchase ({asset.purchase_year})</span>
                        <span className="text-xs font-semibold text-primary-foreground">
                            ₹ {Number(asset.original_purchase_price).toLocaleString('en-IN')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Valuation & Appreciation Metric */}
            <div className="p-5">
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-border">
                    <div>
                        <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                            Current Estimated Valuation
                        </span>
                        <p className="text-xl font-black text-foreground mt-0.5">
                            ₹ {Number(asset.current_estimated_valuation).toLocaleString('en-IN')}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-xs font-bold text-success">
                            <span>▲ +{asset.valuation_trend_pct}%</span>
                            <span className="font-normal text-muted-foreground">
                                (+₹{Number(appreciationAmount).toLocaleString('en-IN')})
                            </span>
                        </div>
                    </div>

                    <div>
                        <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                            Monthly Rental Yield
                        </span>
                        <p className="text-xl font-black text-primary mt-0.5">
                            ₹ {Number(asset.monthly_rental_estimate).toLocaleString('en-IN')}
                            <span className="text-xs font-medium text-muted-foreground"> /mo</span>
                        </p>
                        <span className="text-[11px] text-muted-foreground block mt-1">
                            Gross Yield ~3.2% p.a.
                        </span>
                    </div>
                </div>

                {/* Direct Buyer Offers Toggle */}
                <div className="mt-4 p-4 bg-muted/40 rounded-xl border border-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-xs font-bold text-foreground">
                                Open to Direct Buyer Offers
                            </h4>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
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
                            <div className="w-11 h-6 bg-muted peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-ring rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-card after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>

                    {isOpenToOffers && (
                        <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-xs">
                            <span className="text-foreground font-medium">Minimum Acceptable Offer:</span>
                            <div className="flex items-center gap-1 font-bold text-foreground">
                                <span>₹</span>
                                <input
                                    type="number"
                                    className="w-28 px-2 py-1 text-xs border border-input rounded-xl text-end font-bold bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    value={minOffer}
                                    onChange={(e) => setMinOffer(Number(e.target.value))}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Inquiry Count & Offer CTA */}
                <div className="mt-4 flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">
                        Received <strong className="text-foreground">{asset.inquiries_received_count || 0}</strong> direct offers
                    </span>

                    {isOpenToOffers && (
                        <button
                            type="button"
                            onClick={() => setShowOfferModal(true)}
                            className="px-3 py-1.5 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            Make Direct Offer
                        </button>
                    )}
                </div>

                {/* Direct Offer Modal (Simulated) */}
                {showOfferModal && (
                    <div className="mt-4 p-4 border border-border bg-muted/30 rounded-xl shadow-inner">
                        <h5 className="font-bold text-xs text-foreground mb-2">Submit Verified Buyer Offer</h5>
                        {offerStatus ? (
                            <div className={`p-2 rounded-xl text-xs mb-2 ${offerStatus.success ? 'bg-success-soft text-success' : 'bg-danger-soft text-destructive'}`}>
                                {offerStatus.message}
                            </div>
                        ) : (
                            <form onSubmit={handleDirectOfferSubmit} className="space-y-2">
                                <input
                                    type="number"
                                    placeholder={`Offer Amount (Min ₹${Number(asset.minimum_acceptable_offer || 0).toLocaleString('en-IN')})`}
                                    value={buyerOfferAmount}
                                    onChange={(e) => setBuyerOfferAmount(e.target.value)}
                                    className="w-full px-3 py-1.5 bg-background border border-input text-foreground placeholder:text-muted-foreground rounded-xl text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    required
                                />
                                <div className="flex gap-2">
                                    <button
                                        type="submit"
                                        className="flex-1 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        Submit Offer
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setShowOfferModal(false); setOfferStatus(null); }}
                                        className="px-3 py-1.5 border border-border bg-background hover:bg-muted rounded-xl text-xs text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
