"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, FileText, Upload, CheckCircle2, Clock, AlertTriangle, Eye, Download, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { v1Get, portalError } from "@/api/portalApi";
import BuilderKycUploadModal from "./BuilderKycUploadModal";

export default function BuilderKycPage() {
  const [loading, setLoading] = useState(true);
  const [builderId, setBuilderId] = useState(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    fetchKycData();
  }, []);

  const fetchKycData = async () => {
    setLoading(true);
    try {
      const profile = await v1Get("builders/profile");
      const bId = profile?.id;
      setBuilderId(bId);

      if (bId) {
        const docs = await v1Get("builders/kyc/documents", { builder_id: bId });
        if (Array.isArray(docs) && docs.length > 0) {
          setDocuments(
            docs.map((d) => ({
              id: d.id,
              title: d.document_type?.replace(/_/g, " ") || "KYC Document",
              category: d.document_type || "Statutory License",
              status: d.status || "APPROVED",
              file_name: d.file_name || d.file_path?.split("/").pop() || "compliance_doc.pdf",
              upload_date: d.created_at ? new Date(d.created_at).toLocaleDateString() : "Recent",
              expiry: d.expires_at || "Valid",
              download_url: d.download_url || d.file_path
            }))
          );
        } else {
          // Default required slots if none uploaded yet
          setDocuments([
            { id: 1, title: "RERA Developer Registration Certificate", category: "RERA_CERTIFICATE", status: "PENDING_UPLOAD", file_name: "Not Uploaded", upload_date: "—", expiry: "Required" },
            { id: 2, title: "GST Registration Certificate", category: "GST_CERTIFICATE", status: "PENDING_UPLOAD", file_name: "Not Uploaded", upload_date: "—", expiry: "Required" },
            { id: 3, title: "Company PAN Card", category: "COMPANY_PAN", status: "PENDING_UPLOAD", file_name: "Not Uploaded", upload_date: "—", expiry: "Required" },
            { id: 4, title: "Certificate of Incorporation (CIN)", category: "CIN_CERTIFICATE", status: "PENDING_UPLOAD", file_name: "Not Uploaded", upload_date: "—", expiry: "Required" },
          ]);
        }
      }
    } catch (err) {
      console.warn("Could not load KYC documents", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadNew = () => {
    setIsUploadModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Statutory Due Diligence
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            KYC Verification & Compliance Vault
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Upload sanctioned layout blueprints, RERA certificates, clear title search reports, and bank APF approvals to unlock the 95%+ Developer Trust Badge.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground">Mandatory Developer Compliance Records</h2>
          <p className="text-xs text-muted-foreground">Verified documents enhance buyer trust and expedite home loan processing.</p>
        </div>
        <button
          onClick={handleUploadNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Upload className="w-3.5 h-3.5" /> Upload Document
        </button>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map((doc) => (
          <div key={doc.id} className="p-5 bg-card text-card-foreground border border-border rounded-2xl shadow-card flex flex-col justify-between hover:border-amber-500/50 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                  {doc.category}
                </span>
                {doc.status === "APPROVED" ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300">
                    <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" /> In Review
                  </span>
                )}
              </div>
              <h3 className="font-bold text-foreground text-sm">{doc.title}</h3>
              <p className="text-xs font-mono text-muted-foreground mt-1 truncate">{doc.file_name}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
              <span>Uploaded: {doc.upload_date}</span>
              {doc.download_url ? (
                <a 
                  href={doc.download_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </a>
              ) : (
                <button 
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Upload className="w-3.5 h-3.5" /> Upload
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <BuilderKycUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        builderId={builderId}
        onRefresh={fetchKycData}
      />
    </div>
  );
}

