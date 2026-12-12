import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function PropertyBrochureDownloadCard({ propertyId, propertyTitle }) {
    const [qrData, setQrData] = useState(null);
    const [loadingQr, setLoadingQr] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!propertyId) return;

        let isMounted = true;
        setLoadingQr(true);

        fetch(`${getApiBaseUrl()}/v1/properties/${propertyId}/brochure/qr`)
            .then((res) => res.json())
            .then((data) => {
                if (isMounted && data && !data.error && data.data) {
                    setQrData(data.data);
                }
            })
            .catch((err) => console.error('Error fetching brochure QR:', err))
            .finally(() => {
                if (isMounted) setLoadingQr(false);
            });

        return () => {
            isMounted = false;
        };
    }, [propertyId]);

    const handleDownloadPdf = () => {
        setDownloading(true);
        // Direct download via window.open or fetch
        const pdfUrl = `${getApiBaseUrl()}/v1/properties/${propertyId}/brochure/pdf`;
        window.open(pdfUrl, '_blank');
        setTimeout(() => setDownloading(false), 2000);
    };

    const handleCopyLink = () => {
        const url = qrData?.listing_url || `${window.location.origin}/properties/${propertyId}`;
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    return (
        <div className="my-5 rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-lg text-white">
                        📄
                    </div>
                    <div>
                        <h3 className="text-base sm:text-lg font-bold text-foreground">
                            2-Page Verified PDF Brochure
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Print-ready executive summary with dynamic mobile handoff QR code
                        </p>
                    </div>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    ✓ Timestamped PDF Dossier
                </span>
            </div>

            <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1fr_240px]">
                {/* Left Column: Action & Details */}
                <div>
                    <p className="mb-4 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                        Download the official comprehensive dossier containing verified municipal approvals, carpet area breakdown, financial EMI projections, and offline property details.
                    </p>

                    <div className="flex flex-col gap-2.5">
                        <button
                            type="button"
                            onClick={handleDownloadPdf}
                            disabled={downloading}
                            className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                downloading
                                    ? 'cursor-not-allowed bg-muted text-muted-foreground'
                                    : 'bg-sky-600 shadow-soft-sm hover:bg-sky-700'
                            }`}
                        >
                            <span>📥</span>
                            <span>{downloading ? 'Preparing 2-Page PDF...' : 'Download Printable PDF Brochure'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleCopyLink}
                            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs sm:text-sm font-medium text-foreground transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <span>🔗</span>
                            <span>{copied ? '✓ Verified Link Copied!' : 'Copy Mobile Deep Link'}</span>
                        </button>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
                        <span>• Format: A4 Standard (2 Pages)</span>
                        <span>• Size: ~150 KB</span>
                        <span>• Auto-stamped with Date</span>
                    </div>
                </div>

                {/* Right Column: Dynamic QR Pass */}
                <div className="rounded-xl border border-border bg-background p-4 text-center shadow-soft-xs">
                    <div className="mb-2 text-xs font-semibold text-foreground">
                        📱 Scan with Smartphone Camera
                    </div>

                    {loadingQr ? (
                        <div className="mx-auto flex h-[130px] w-[130px] items-center justify-center rounded-lg bg-muted">
                            <span className="text-[11px] text-muted-foreground">Generating QR...</span>
                        </div>
                    ) : qrData?.qr_data_uri ? (
                        <Image
                            src={qrData.qr_data_uri}
                            alt="Property QR Pass"
                            width={130}
                            height={130}
                            unoptimized
                            className="mx-auto block h-[130px] w-[130px] rounded-md bg-white p-1"
                        />
                    ) : (
                        <div className="mx-auto flex h-[130px] w-[130px] items-center justify-center rounded-lg bg-muted">
                            <span className="text-[10px] text-muted-foreground">QR Code Preview</span>
                        </div>
                    )}

                    <div className="mt-2 text-[10px] text-muted-foreground">
                        Instant mobile handoff for buyer virtual tours & seller verified credentials
                    </div>
                </div>
            </div>
        </div>
    );
}
