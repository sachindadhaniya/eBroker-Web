import React, { useState } from 'react';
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
                    onClick={handleDownloadPdf}
                    disabled={downloading}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all active:scale-95 disabled:opacity-50"
                    title="Download Official 2-Page Verified PDF Brochure"
                >
                    <LuDownload className="text-base" />
                    <span>{downloading ? 'Preparing...' : 'Brochure PDF'}</span>
                </button>

                {/* Dynamic QR Code Button */}
                <button
                    onClick={handleOpenQr}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs sm:text-sm transition-all active:scale-95"
                    title="View Instant Listing QR Code"
                >
                    <LuQrCode className="text-base text-gray-800" />
                    <span className="hidden sm:inline">QR Pass</span>
                </button>
            </div>

            {/* QR Modal */}
            {showQrModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl text-center relative border border-gray-100">
                        <button
                            onClick={() => setShowQrModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 w-8 h-8 rounded-full flex items-center justify-center bg-gray-50"
                        >
                            ✕
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                            <LuQrCode />
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 tracking-tight">
                            Instant Property QR Pass
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Scan with any smartphone camera to open this listing directly.
                        </p>

                        <div className="my-5 p-4 bg-gray-50 rounded-2xl inline-block border border-gray-100">
                            {loadingQr ? (
                                <div className="w-48 h-48 flex items-center justify-center text-xs text-gray-400 animate-pulse">
                                    Generating Dynamic QR...
                                </div>
                            ) : qrData?.qr_data_uri ? (
                                <img
                                    src={qrData.qr_data_uri}
                                    alt="Property QR Code"
                                    className="w-48 h-48 rounded-xl object-contain shadow-xs"
                                />
                            ) : (
                                <div className="w-48 h-48 flex items-center justify-center text-xs text-gray-400">
                                    Unable to load QR
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={handleCopyLink}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition-all"
                            >
                                {copied ? <LuCheck className="text-emerald-600" /> : <LuShare2 />}
                                <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
                            </button>
                            <button
                                onClick={handleDownloadPdf}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-xs"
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

