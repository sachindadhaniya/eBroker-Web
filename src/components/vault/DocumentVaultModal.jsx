import React, { useState } from 'react';
import api from '@/api/axiosMiddleware';

const DOC_TYPES = [
  { value: 'SATBARA_7_12', label: '7/12 Satbara Extract (Gujarat/Maharashtra)' },
  { value: 'INDEX_2', label: 'Index II Document' },
  { value: 'SALE_DEED', label: 'Registered Conveyance / Sale Deed' },
  { value: 'KHATA_CERTIFICATE', label: 'Khata Certificate / Property Card' },
  { value: 'SANCTIONED_PLAN', label: 'Sanctioned Layout / Building Plan' },
  { value: 'LEASE_AGREEMENT', label: 'Registered Rental / Lease Agreement' },
  { value: 'POLICE_VERIFICATION', label: 'Tenant Police Verification NOC' },
];

export default function DocumentVaultModal({ isOpen, onClose, propertyId, initialDocuments = [], rentalAgreement = null }) {
  const [activeTab, setActiveTab] = useState('documents'); // 'documents' | 'rental'
  const [documents, setDocuments] = useState(initialDocuments);
  const [selectedDocType, setSelectedDocType] = useState('SATBARA_7_12');
  const [docTitle, setDocTitle] = useState('');
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [signedUrls, setSignedUrls] = useState({});
  const [loadingUrls, setLoadingUrls] = useState({});

  if (!isOpen) return null;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !docTitle) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('doc_type', selectedDocType);
    formData.append('title', docTitle);
    if (propertyId) formData.append('property_id', propertyId);

    try {
      const res = await api.post('v1/vault/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const data = res.data;
      if (data.success) {
        setDocuments([data.data, ...documents]);
        setDocTitle('');
        setFile(null);
      } else {
        alert(data.message || 'Upload failed');
      }
    } catch (err) {
      console.error('Failed to upload document', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerateSignedUrl = async (docId) => {
    setLoadingUrls(prev => ({ ...prev, [docId]: true }));
    try {
      const res = await api.get(`v1/vault/${docId}/signed-url`);
      const data = res.data;
      if (data.success) {
        setSignedUrls(prev => ({
          ...prev,
          [docId]: {
            url: data.data.signed_url,
            expiresAt: new Date(data.data.expires_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }
        }));
      }
    } catch (err) {
      console.error('Failed to get signed URL', err);
    } finally {
      setLoadingUrls(prev => ({ ...prev, [docId]: false }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-card text-card-foreground p-6 shadow-card border border-border">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-success-soft text-success font-bold text-sm">
                🔒
              </span>
              <h2 className="text-xl font-black text-foreground tracking-tight">Private Document Vault & Title Diligence</h2>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Encrypted document storage with 15-minute temporary signed links and inspection checklists.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {/* Statutory Disclaimer Alert */}
        <div className="mt-4 rounded-xl border border-warning/30 bg-warning-soft p-3.5 text-xs text-foreground flex items-start gap-2.5">
          <span className="text-base leading-none">⚖️</span>
          <div>
            <span className="font-bold">Statutory Diligence Disclaimer:</span> Administrative title review is not a legal conveyance warranty, encumbrance certificate, or title guarantee; buyer/tenant must conduct independent legal diligence.
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="mt-4 flex gap-2 border-b border-border text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className={`pb-2.5 px-3 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === 'documents'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Vault Documents ({documents.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rental')}
            className={`pb-2.5 px-3 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === 'rental'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Rental & Meter Inspections
          </button>
        </div>

        {/* Tab 1: Documents */}
        {activeTab === 'documents' && (
          <div className="mt-5 space-y-6">
            {/* Upload Box */}
            <form onSubmit={handleUpload} className="rounded-2xl border border-dashed border-border bg-muted/40 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground mb-3">Upload Secured Record</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Document Category</label>
                  <select
                    value={selectedDocType}
                    onChange={(e) => setSelectedDocType(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {DOC_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Document Label / Title</label>
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g. 7/12 Extract Survey No. 42"
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">File (PDF, PNG, JPG)</label>
                  <input
                    type="file"
                    onChange={(e) => setFile(e.target.files[0])}
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="w-full text-xs text-muted-foreground file:me-2 file:rounded-xl file:border-0 file:bg-primary/10 file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/20"
                    required
                  />
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={isUploading || !file || !docTitle}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-soft-sm hover:bg-primary/90 transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isUploading ? 'Uploading & Hashing...' : 'Upload to Secure Vault'}
                </button>
              </div>
            </form>

            {/* Document List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Repository Files</h3>
              {documents.length === 0 ? (
                <div className="rounded-2xl border border-border p-8 text-center text-xs text-muted-foreground">
                  No documents uploaded to this property vault yet.
                </div>
              ) : (
                documents.map((doc) => {
                  const signed = signedUrls[doc.id];
                  const isLoading = loadingUrls[doc.id];

                  return (
                    <div key={doc.id} className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-foreground">{doc.title}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            doc.verification_status === 'VERIFIED'
                              ? 'bg-success-soft text-success'
                              : doc.verification_status === 'FLAGGED'
                              ? 'bg-danger-soft text-destructive'
                              : 'bg-warning-soft text-warning'
                          }`}>
                            {doc.verification_status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Type: <span className="font-semibold">{doc.doc_type}</span>
                          {doc.sha256_hash && (
                            <span className="ms-2 font-mono text-[11px] text-muted-foreground">
                              SHA256: {doc.sha256_hash.substring(0, 10)}...
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {signed ? (
                          <div className="flex items-center gap-2">
                            <a
                              href={signed.url}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-soft-sm hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Download File
                            </a>
                            <span className="text-[11px] text-muted-foreground">
                              (Expires at {signed.expiresAt})
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleGenerateSignedUrl(doc.id)}
                            disabled={isLoading}
                            className="rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {isLoading ? 'Generating Link...' : 'Generate 15-Min Signed Link'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Rental & Meter Inspections */}
        {activeTab === 'rental' && (
          <div className="mt-5 space-y-5">
            {rentalAgreement ? (
              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Active Lease Agreement (11-Month Tenancy)</h3>
                    <p className="text-xs text-muted-foreground">
                      Standard Indian Tenancy (Maharashtra / Gujarat Rent Control Model)
                    </p>
                  </div>
                  <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-bold text-success">
                    {rentalAgreement.status || 'ACTIVE'}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div className="rounded-xl bg-muted/40 p-3">
                    <p className="text-muted-foreground">Monthly Rent</p>
                    <p className="text-sm font-black text-foreground">₹{Number(rentalAgreement.monthly_rent || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-3">
                    <p className="text-muted-foreground">Security Deposit</p>
                    <p className="text-sm font-black text-foreground">₹{Number(rentalAgreement.security_deposit || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-3">
                    <p className="text-muted-foreground">Duration</p>
                    <p className="text-sm font-black text-foreground">{rentalAgreement.lease_duration_months || 11} Months</p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-3">
                    <p className="text-muted-foreground">Rent Due Day</p>
                    <p className="text-sm font-black text-foreground">{rentalAgreement.rent_due_day || 5}th of month</p>
                  </div>
                </div>

                {/* Move-in Meter Readings & Fixtures */}
                <div className="border-t border-border pt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Digital Move-In Inspection Checklist
                  </h4>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border p-3">
                      <p className="text-muted-foreground">Electricity Meter</p>
                      <p className="font-mono font-bold text-foreground mt-1">
                        {rentalAgreement.electricity_meter_reading || '14285.4 kWh'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border p-3">
                      <p className="text-muted-foreground">PNG / Gas Meter</p>
                      <p className="font-mono font-bold text-foreground mt-1">
                        {rentalAgreement.gas_meter_reading || '312.8 SCM'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border p-3">
                      <p className="text-muted-foreground">Water Meter</p>
                      <p className="font-mono font-bold text-foreground mt-1">
                        {rentalAgreement.water_meter_reading || '542.0 KL'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-border p-8 text-center text-xs text-muted-foreground">
                No active rental lease agreement associated with this listing.
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
