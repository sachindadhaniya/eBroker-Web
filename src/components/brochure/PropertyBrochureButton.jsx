import React, { useState } from 'react';
import Image from 'next/image';
import { LuDownload, LuQrCode, LuShare2, LuCheck } from 'react-icons/lu';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * 1-Click Digital Branded PDF Brochure & Dynamic QR Code Modal/Button
 * Enables instant downloading of verified 2-page brochures with embedded dynamic QR code.
 */
export default function PropertyBrochureButton({ propertyId, propertyTitle }) {
    const [downloading, setDownloading] = useState(false);
    const [showQrModal, setShowQrModal] = useState(false);
    const [qrData, setQrData] = useState(null);
    const [loadingQr, setLoadingQr] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleDownloadPdf = () => {
        if (!propertyId) return;
        setDownloading(true);
        const downloadUrl = `${getApiBaseUrl()}/v1/properties/${propertyId}/brochure/pdf`;
        window.open(downloadUrl, '_blank');
        setTimeout(() => setDownloading(false), 2000);
    };

    const handleOpenQr = () => {
        setShowQrModal(true);
        if (!qrData && propertyId) {
            setLoadingQr(true);
            fetch(`${getApiBaseUrl()}/v1/properties/${propertyId}/brochure/qr`)
                .then(res => res.json())
                .then(json => {
                    if (json && json.status === 'success') {
                        setQrData(json);
                    } else {
                        // Fallback QR generation
                        const pageUrl = window.location.href;
                        setQrData({
                            qr_data_uri: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(pageUrl)}`,
                            listing_url: pageUrl
                        });
                    }
                })
                .catch(() => {
                    const pageUrl = window.location.href;
                    setQrData({
                        qr_data_uri: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(pageUrl)}`,
                        listing_url: pageUrl
                    });
                })
                .finally(() => setLoadingQr(false));
        }
    };

    const handleCopyLink = () => {
        const link = qrData?.listing_url || window.location.href;
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <>
            <div className="flex items-center gap-2">
                {/* 1-Click PDF Brochure Button */}
                <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={downloading}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs sm:text-sm shadow-sm transition-all active:scale-95 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    title="Download Official 2-Page Verified PDF Brochure"
                >
                    <LuDownload className="text-base" />
                    <span>{downloading ? 'Preparing...' : 'Brochure PDF'}</span>
                </button>

                {/* Dynamic QR Code Button */}
                <button
                    type="button"
                    onClick={handleOpenQr}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-muted hover:bg-muted/80 text-foreground border border-border font-semibold text-xs sm:text-sm transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    title="View Instant Listing QR Code"
                >
                    <LuQrCode className="text-base text-foreground" />
                    <span className="hidden sm:inline">QR Pass</span>
                </button>
            </div>

            {/* QR Modal */}
            {showQrModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-card text-center relative border border-border">
                        <button
                            type="button"
                            onClick={() => setShowQrModal(false)}
                            aria-label="Close QR modal"
                            className="absolute top-4 end-4 text-muted-foreground hover:text-foreground w-8 h-8 rounded-xl flex items-center justify-center bg-muted hover:bg-muted/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            ✕
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                            <LuQrCode />
                        </div>

                        <h3 className="text-lg font-bold text-foreground tracking-tight">
                            Instant Property QR Pass
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">
                            Scan with any smartphone camera to open this listing directly.
                        </p>

                        <div className="my-5 p-4 bg-muted/50 rounded-2xl inline-block border border-border">
                            {loadingQr ? (
                                <div className="w-48 h-48 flex items-center justify-center text-xs text-muted-foreground animate-pulse">
                                    Generating Dynamic QR...
                                </div>
                            ) : qrData?.qr_data_uri ? (
                                <div className="bg-white p-2 rounded-xl">
                                    <Image
                                        src={qrData.qr_data_uri}
                                        alt="Property QR Code"
                                        width={176}
                                        height={176}
                                        unoptimized
                                        className="w-44 h-44 rounded-lg object-contain"
                                    />
                                </div>
                            ) : (
                                <div className="w-48 h-48 flex items-center justify-center text-xs text-muted-foreground">
                                    Unable to load QR
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={handleCopyLink}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground border border-border font-semibold text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {copied ? <LuCheck className="text-success" /> : <LuShare2 />}
                                <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleDownloadPdf}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <LuDownload />
                                <span>Download PDF</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

