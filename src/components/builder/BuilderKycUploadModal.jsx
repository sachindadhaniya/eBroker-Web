"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, Upload, FileText, CheckCircle2, 
  XCircle, Clock, AlertCircle, ExternalLink, X, Building, Receipt, FileSpreadsheet
} from "lucide-react";
import toast from "react-hot-toast";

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
    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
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

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
              <h2 className="text-xl font-bold text-slate-900">Developer Multi-Doc KYC Verification</h2>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Upload statutory company credentials for RERA, GST, and CIN verification badges.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition"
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
                    ? "border-emerald-200 bg-emerald-50/30"
                    : uploaded?.verification_status === "REJECTED"
                    ? "border-red-200 bg-red-50/20"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`p-2.5 rounded-lg ${
                      uploaded?.verification_status === "VERIFIED"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-700"
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">{dt.label}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{dt.desc}</p>
                      {uploaded?.document_number && (
                        <p className="text-xs font-mono text-slate-700 mt-1">
                          No: <span className="font-bold">{uploaded.document_number}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    {uploaded ? (
                      <div className="flex flex-col items-end gap-1.5">
                        {uploaded.verification_status === "VERIFIED" && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                        {uploaded.verification_status === "PENDING" && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                            <Clock className="w-3.5 h-3.5" /> In Review
                          </span>
                        )}
                        {uploaded.verification_status === "REJECTED" && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-800">
                            <XCircle className="w-3.5 h-3.5" /> Rejected
                          </span>
                        )}
                        {uploaded.signed_url && (
                          <a 
                            href={uploaded.signed_url} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1"
                          >
                            View File <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => setUploadingDoc(uploadingDoc === dt.id ? null : dt.id)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                      >
                        <Upload className="w-3.5 h-3.5" /> Upload
                      </button>
                    )}
                  </div>
                </div>

                {uploadingDoc === dt.id && (
                  <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-700 block mb-1">
                        Credential / Registration No.
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. PR/GJ/RAJKOT/... or 24AAACB..."
                        value={docNumber}
                        onChange={(e) => setDocNumber(e.target.value)}
                        className="w-full text-xs px-3 py-2 border rounded-lg focus:ring-1 focus:ring-emerald-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-700 block mb-1">
                        Select File (PDF, PNG, JPG)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => setSelectedFile(e.target.files[0])}
                        className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:bg-slate-100 file:text-slate-700"
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end gap-2 mt-2">
                      <button
                        onClick={() => setUploadingDoc(null)}
                        className="text-xs px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleUpload(dt.id)}
                        className="text-xs px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700"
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

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> All uploaded documents are stored in encrypted private storage.
          </span>
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
