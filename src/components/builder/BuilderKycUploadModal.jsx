"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, Upload, FileText, CheckCircle2, 
  XCircle, Clock, AlertCircle, ExternalLink, X, Building, Receipt, FileSpreadsheet
} from "lucide-react";
import toast from "react-hot-toast";
import { store } from "@/redux/store";
import { getApiHost } from "@/utils/apiBase";

const DOC_TYPES = [
  { id: "RERA_CERTIFICATE", label: "State RERA License / Certificate", icon: ShieldCheck, desc: "Official RERA project or developer certificate" },
  { id: "GST_CERTIFICATE", label: "GSTIN Registration (GST REG-06)", icon: Receipt, desc: "Form GST REG-06 Certificate of Registration" },
  { id: "COMPANY_PAN", label: "Company Permanent Account Number (PAN)", icon: FileText, desc: "Corporate entity or partnership PAN card" },
  { id: "CIN_CERTIFICATE", label: "Certificate of Incorporation (CIN)", icon: Building, desc: "Ministry of Corporate Affairs (MCA) certificate" },
];

export default function BuilderKycUploadModal({ isOpen, onClose, builderId, onRefresh }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(null);
  const [docNumber, setDocNumber] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    if (isOpen && builderId) {
      fetchDocuments();
    }
  }, [isOpen, builderId]);

  const fetchDocuments = async () => {
    const token = store.getState()?.User?.jwtToken;
    if (!token) {
      toast.error("Please sign in to view KYC documents.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/builders/kyc/documents?builder_id=${builderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      const json = await res.json();
      if (!json.error && json.data) {
        setDocuments(json.data);
      }
    } catch (err) {
      console.error("Failed to load KYC documents", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (docType) => {
    if (!selectedFile) {
      toast.error("Please select a document file to upload (PDF, JPG, PNG)");
      return;
    }

    const formData = new FormData();
    formData.append("builder_id", builderId);
    formData.append("document_type", docType);
    formData.append("document_file", selectedFile);
    if (docNumber) {
      formData.append("document_number", docNumber);
    }

    const token = store.getState()?.User?.jwtToken;
    if (!token) {
      toast.error("Please sign in to upload KYC documents.");
      return;
    }

    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/builders/kyc/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const json = await res.json();
      if (!json.error) {
        toast.success(`${docType.replace('_', ' ')} uploaded successfully! Under review.`);
        setUploadingDoc(null);
        setSelectedFile(null);
        setDocNumber("");
        fetchDocuments();
        if (onRefresh) onRefresh();
      } else {
        toast.error(json.message || "Upload failed");
      }
    } catch (err) {
      toast.error("Failed to upload document");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
      <div className="bg-card text-card-foreground rounded-2xl shadow-soft-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border">
        <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xl font-bold text-foreground">Developer Multi-Doc KYC Verification</h2>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Upload statutory company credentials for RERA, GST, and CIN verification badges.
            </p>
          </div>
          <button 
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {DOC_TYPES.map((dt) => {
            const uploaded = documents.find(d => d.document_type === dt.id);
            const Icon = dt.icon;

            return (
              <div 
                key={dt.id} 
                className={`border rounded-xl p-4 transition ${
                  uploaded?.verification_status === "VERIFIED"
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : uploaded?.verification_status === "REJECTED"
                    ? "border-destructive/30 bg-destructive/5"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`p-2.5 rounded-xl ${
                      uploaded?.verification_status === "VERIFIED"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-muted text-foreground"
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground text-sm">{dt.label}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{dt.desc}</p>
                      {uploaded?.document_number && (
                        <p className="text-xs font-mono text-foreground mt-1">
                          No: <span className="font-bold">{uploaded.document_number}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    {uploaded ? (
                      <div className="flex flex-col items-end gap-1.5">
                        {uploaded.verification_status === "VERIFIED" && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                        {uploaded.verification_status === "PENDING" && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300">
                            <Clock className="w-3.5 h-3.5" /> In Review
                          </span>
                        )}
                        {uploaded.verification_status === "REJECTED" && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-destructive/15 text-destructive">
                            <XCircle className="w-3.5 h-3.5" /> Rejected
                          </span>
                        )}
                        {uploaded.signed_url && (
                          <a 
                            href={uploaded.signed_url} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-xs text-primary hover:underline inline-flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            View File <ExternalLink className="w-3 h-3 rtl:-scale-x-100" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => setUploadingDoc(uploadingDoc === dt.id ? null : dt.id)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-border text-foreground hover:bg-muted inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Upload className="w-3.5 h-3.5" /> Upload
                      </button>
                    )}
                  </div>
                </div>

                {uploadingDoc === dt.id && (
                  <div className="mt-4 pt-4 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-foreground block mb-1">
                        Credential / Registration No.
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. PR/GJ/RAJKOT/... or 24AAACB..."
                        value={docNumber}
                        onChange={(e) => setDocNumber(e.target.value)}
                        className="w-full text-xs px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-foreground block mb-1">
                        Select File (PDF, PNG, JPG)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => setSelectedFile(e.target.files[0])}
                        className="w-full text-xs text-muted-foreground file:me-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:bg-muted file:text-foreground"
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end gap-2 mt-2">
                      <button
                        onClick={() => setUploadingDoc(null)}
                        className="text-xs px-3 py-1.5 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleUpload(dt.id)}
                        className="text-xs px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Submit Document
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-4 bg-muted/50 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> All uploaded documents are stored in encrypted private storage.
          </span>
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
