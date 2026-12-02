import React, { useState, useEffect } from 'react';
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
        <div style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.05)',
            padding: '24px',
            margin: '20px 0',
            fontFamily: 'Inter, system-ui, sans-serif'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        background: '#0284c7',
                        color: '#fff',
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px'
                    }}>
                        📄
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
                            2-Page Verified PDF Brochure
                        </h3>
                        <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                            Print-ready executive summary with dynamic mobile handoff QR code
                        </p>
                    </div>
                </div>
                <span style={{
                    background: '#ecfdf5',
                    color: '#059669',
                    border: '1px solid #a7f3d0',
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: '600'
                }}>
                    ✓ Timestamped PDF Dossier
                </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'center' }}>
                {/* Left Column: Action & Details */}
                <div>
                    <p style={{ fontSize: '13px', color: '#334155', lineHeight: '1.6', margin: '0 0 16px 0' }}>
                        Download the official comprehensive dossier containing verified municipal approvals, carpet area breakdown, financial EMI projections, and offline property details.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button
                            onClick={handleDownloadPdf}
                            disabled={downloading}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                background: downloading ? '#94a3b8' : '#0284c7',
                                color: '#ffffff',
                                border: 'none',
                                padding: '12px 20px',
                                borderRadius: '10px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: downloading ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)'
                            }}
                        >
                            <span>📥</span>
                            <span>{downloading ? 'Preparing 2-Page PDF...' : 'Download Printable PDF Brochure'}</span>
                        </button>

                        <button
                            onClick={handleCopyLink}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                background: '#f1f5f9',
                                color: '#0f172a',
                                border: '1px solid #cbd5e1',
                                padding: '10px 18px',
                                borderRadius: '10px',
                                fontSize: '13px',
                                fontWeight: '500',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <span>🔗</span>
                            <span>{copied ? '✓ Verified Link Copied!' : 'Copy Mobile Deep Link'}</span>
                        </button>
                    </div>

                    <div style={{ display: 'flex', gap: '16px', marginTop: '16px', fontSize: '11px', color: '#64748b' }}>
                        <span>• Format: A4 Standard (2 Pages)</span>
                        <span>• Size: ~150 KB</span>
                        <span>• Auto-stamped with Date</span>
                    </div>
                </div>

                {/* Right Column: Dynamic QR Pass */}
                <div style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
                }}>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: '#0f172a', marginBottom: '8px' }}>
                        📱 Scan with Smartphone Camera
                    </div>

                    {loadingQr ? (
                        <div style={{ width: '130px', height: '130px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: '8px' }}>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Generating QR...</span>
                        </div>
                    ) : qrData?.qr_data_uri ? (
                        <img
                            src={qrData.qr_data_uri}
                            alt="Property QR Pass"
                            style={{ width: '130px', height: '130px', margin: '0 auto', display: 'block', borderRadius: '6px' }}
                        />
                    ) : (
                        <div style={{ width: '130px', height: '130px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', borderRadius: '8px' }}>
                            <span style={{ fontSize: '10px', color: '#94a3b8' }}>QR Code Preview</span>
                        </div>
                    )}

                    <div style={{ fontSize: '10px', color: '#64748b', marginTop: '8px' }}>
                        Instant mobile handoff for buyer virtual tours & seller verified credentials
                    </div>
                </div>
            </div>
        </div>
    );
}
