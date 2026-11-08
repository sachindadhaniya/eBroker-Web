"use client";

import React, { useState } from "react";
import { ShieldCheck, FileText, Upload, CheckCircle2, Clock, AlertTriangle, Eye, Download } from "lucide-react";
import toast from "react-hot-toast";

export default function BuilderKycPage() {
  const [documents, setDocuments] = useState([
    {
      id: 1,
      title: "RERA Developer Registration Certificate",
      category: "Statutory License",
      status: "APPROVED",
      file_name: "rera_developer_license_2026.pdf",
      upload_date: "12 Oct 2026",
      expiry: "31 Dec 2030"
    },
    {
      id: 2,
      title: "Master Sanctioned Layout & Tower Plans",
      category: "Municipal Approval",
      status: "APPROVED",
      file_name: "sanctioned_building_layout_revised.pdf",
      upload_date: "18 Oct 2026",
      expiry: "Permanent"
    },
    {
      id: 3,
      title: "Clear Title Deed & 30-Year Search Report",
      category: "Legal & Title",
      status: "APPROVED",
      file_name: "title_search_report_30yr.pdf",
      upload_date: "20 Oct 2026",
      expiry: "Permanent"
    },
    {
      id: 4,
      title: "National Bank Home Loan Approval Letters",
      category: "Banking Project APF",
      status: "APPROVED",
      file_name: "sbi_hdfc_icici_apf_approvals.pdf",
      upload_date: "25 Oct 2026",
      expiry: "30 Nov 2027"
    },
    {
      id: 5,
      title: "State Environmental Impact Clearance (SEAC)",
      category: "Environmental",
      status: "IN_REVIEW",
      file_name: "environmental_clearance_noc.pdf",
      upload_date: "01 Nov 2026",
      expiry: "Pending Verification"
    }
  ]);

  const handleUploadNew = () => {
    toast.success("Document uploaded successfully and queued for compliance verification!");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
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
          <h2 className="text-lg font-bold text-slate-900">Mandatory Developer Compliance Records</h2>
          <p className="text-xs text-slate-500">Verified documents enhance buyer trust and expedite home loan processing.</p>
        </div>
        <button
          onClick={handleUploadNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition"
        >
          <Upload className="w-3.5 h-3.5" /> Upload Document
        </button>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map((doc) => (
          <div key={doc.id} className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col justify-between hover:border-amber-400 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  {doc.category}
                </span>
                {doc.status === "APPROVED" ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                    <Clock className="w-3 h-3 text-amber-600" /> In Review
                  </span>
                )}
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{doc.title}</h3>
              <p className="text-xs font-mono text-slate-500 mt-1 truncate">{doc.file_name}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Uploaded: {doc.upload_date}</span>
              <button 
                onClick={() => toast.success(`Viewing ${doc.file_name}`)}
                className="inline-flex items-center gap-1 text-amber-700 font-bold hover:underline"
              >
                <Eye className="w-3.5 h-3.5" /> View
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

