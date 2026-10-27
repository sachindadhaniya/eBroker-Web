'use client';

import React, { useState, useRef } from 'react';
import { 
  Upload, FileSpreadsheet, Download, CheckCircle, AlertTriangle, 
  XCircle, ArrowRight, ShieldCheck, RefreshCw, Layers, DollarSign,
  AlertOctagon, Info
} from 'lucide-react';
import MassPriceRevisionModal from './MassPriceRevisionModal';

interface BulkInventoryImporterProps {
  projectId: number;
  projectTitle: string;
  onImportComplete?: () => void;
}

export default function BulkInventoryImporter({
  projectId,
  projectTitle,
  onImportComplete,
}: BulkInventoryImporterProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvText, setCsvText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [previewData, setPreviewData] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<any | null>(null);
  const [showRevisionModal, setShowRevisionModal] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadSample = async () => {
    try {
      const response = await fetch('/api/v1/builder/projects/inventory/template?download=1');
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'builder_inventory_import_sample.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (e) {
      console.error('Failed to download template', e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
      setErrorMsg(null);
      setPreviewData(null);
    }
  };

  const handleDryRunPreview = async () => {
    if (!csvFile && !csvText.trim()) {
      setErrorMsg('Please select a CSV file or paste CSV content to preview.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    setPreviewData(null);
    setSuccessResult(null);

    try {
      const formData = new FormData();
      if (csvFile) {
        formData.append('csv_file', csvFile);
      } else {
        formData.append('csv_text', csvText);
      }

      const res = await fetch(`/api/v1/builder/projects/${projectId}/inventory/import-preview`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          // Sanctum Authorization header attached by browser cookie / token
        },
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        setErrorMsg(json.message || 'Validation failed during dry run.');
      } else {
        setPreviewData(json.data);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error executing dry run preview.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!csvFile && !csvText.trim()) return;

    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      if (csvFile) {
        formData.append('csv_file', csvFile);
      } else {
        formData.append('csv_text', csvText);
      }

      const res = await fetch(`/api/v1/builder/projects/${projectId}/inventory/import-confirm`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        setErrorMsg(json.message || 'Transaction error during inventory import.');
      } else {
        setSuccessResult(json.data);
        setPreviewData(null);
        if (onImportComplete) {
          onImportComplete();
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error confirming import.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatInr = (val: number) => {
    if (!val) return '₹0';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
      {/* Header Banner */}
      <div className="p-6 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              2-Step Bulk Inventory Importer
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Safely ingest and upsert units for <strong className="text-slate-700 dark:text-slate-300">{projectTitle}</strong> with automatic dry-run diff preview and RERA protection.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowRevisionModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <DollarSign className="w-4 h-4" />
            Mass Price Revision Tool
          </button>

          <button
            onClick={handleDownloadSample}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            Download Sample CSV
          </button>
        </div>
      </div>

      {/* Main Form Section */}
      <div className="p-6">
        {/* Step Indicator Tabs */}
        <div className="flex items-center border-b border-slate-200 dark:border-slate-800 mb-6">
          <button
            onClick={() => setActiveTab('upload')}
            className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'upload'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Upload className="w-4 h-4" />
            Upload CSV File
          </button>
          <button
            onClick={() => setActiveTab('paste')}
            className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'paste'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Paste CSV Text
          </button>
        </div>

        {/* Tab 1: Drag & Drop File Upload */}
        {activeTab === 'upload' && (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-xl p-8 text-center cursor-pointer bg-slate-50/50 dark:bg-slate-900/50 transition-all"
          >
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv,text/csv,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-3">
              <Upload className="w-6 h-6" />
            </div>
            {csvFile ? (
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{csvFile.name}</p>
                <p className="text-xs text-slate-500 mt-1">{(csvFile.size / 1024).toFixed(1)} KB • Click to choose a different file</p>
              </div>
            ) : (
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  Click to browse or drag and drop your inventory CSV
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Required columns: <code className="text-emerald-600">tower_name</code>, <code className="text-emerald-600">floor_number</code>, <code className="text-emerald-600">unit_number</code>
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Paste Raw CSV Text */}
        {activeTab === 'paste' && (
          <div>
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="tower_name,floor_number,unit_number,bhk,super_builtup_area,base_rate_sqft,status&#10;Tower A,1,101,3,1500,6200,AVAILABLE&#10;Tower A,1,102,2,1150,6000,AVAILABLE"
              className="w-full p-4 font-mono text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 dark:text-slate-200"
            />
          </div>
        )}

        {/* Action Button: Dry-Run Trigger */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Step 1 produces a non-destructive dry-run diff preview without modifying database records.</span>
          </div>

          <button
            onClick={handleDryRunPreview}
            disabled={isProcessing || (!csvFile && !csvText.trim())}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all shadow-sm"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Analyzing CSV...
              </>
            ) : (
              <>
                <span>Run Dry-Run Preview</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mt-6 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-red-900 dark:text-red-300">Import Validation Error</h4>
              <p className="text-xs text-red-700 dark:text-red-400 mt-1">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Success Confirmation Alert */}
        {successResult && (
          <div className="mt-6 p-5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-base">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              Bulk Inventory Import Successfully Committed!
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-center">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-emerald-100 dark:border-emerald-900">
                <span className="text-xs text-slate-500">Created Units</span>
                <p className="text-lg font-bold text-emerald-600">{successResult.created_units_count}</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-emerald-100 dark:border-emerald-900">
                <span className="text-xs text-slate-500">Updated Units</span>
                <p className="text-lg font-bold text-blue-600">{successResult.updated_units_count}</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-emerald-100 dark:border-emerald-900">
                <span className="text-xs text-slate-500">Protected Units Preserved</span>
                <p className="text-lg font-bold text-amber-600">{successResult.protected_units_count}</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-emerald-100 dark:border-emerald-900">
                <span className="text-xs text-slate-500">Project Total Units</span>
                <p className="text-lg font-bold text-purple-600">{successResult.total_units_in_project}</p>
              </div>
            </div>
          </div>
        )}

        {/* Dry-Run Diff Preview Section */}
        {previewData && (
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
            {/* Diff Summary Badges */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Step 2: Dry-Run Diff Analysis
                </h3>
                <p className="text-xs text-slate-500">
                  Carefully review the proposed changes below before confirming database persistence.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-full">
                  <CheckCircle className="w-3.5 h-3.5" />
                  {previewData.summary.to_create_count} to Create
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 rounded-full">
                  <RefreshCw className="w-3.5 h-3.5" />
                  {previewData.summary.to_update_count} to Update
                </span>
                {previewData.summary.blocked_count > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {previewData.summary.blocked_count} RERA Protected
                  </span>
                )}
              </div>
            </div>

            {/* Blocked Units Protection Banner */}
            {previewData.blocked_rows && previewData.blocked_rows.length > 0 && (
              <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
                  <AlertOctagon className="w-4 h-4 text-amber-600" />
                  RERA Customer Protection Guardrail Active ({previewData.blocked_rows.length} units blocked)
                </div>
                <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                  The following units in your CSV are currently marked as <strong>BOOKED, SOLD, or ON HOLD</strong>. To prevent contract disputes and RERA non-compliance, our engine automatically prevents bulk overwriting of booked units.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {previewData.blocked_rows.map((b: any, i: number) => (
                    <span key={i} className="px-2 py-1 bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 text-xs font-mono rounded">
                      {b.tower_name} - {b.unit_number} ({b.existing_status})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Units Preview Table */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 sticky top-0 text-slate-700 dark:text-slate-300 font-semibold">
                  <tr>
                    <th className="p-3">Action</th>
                    <th className="p-3">Tower</th>
                    <th className="p-3">Floor</th>
                    <th className="p-3">Unit No</th>
                    <th className="p-3">BHK</th>
                    <th className="p-3">Super Builtup</th>
                    <th className="p-3">Base Price</th>
                    <th className="p-3">All-Inclusive Est.</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {/* To Create Rows */}
                  {previewData.to_create.map((row: any, i: number) => (
                    <tr key={`create-${i}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3">
                        <span className="px-2 py-0.5 font-bold text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded">
                          CREATE
                        </span>
                      </td>
                      <td className="p-3 font-semibold">{row.tower_name}</td>
                      <td className="p-3">{row.floor_number}</td>
                      <td className="p-3 font-bold">{row.unit_number}</td>
                      <td className="p-3">{row.bhk} BHK</td>
                      <td className="p-3">{row.super_builtup_area} sq.ft</td>
                      <td className="p-3">{formatInr(row.base_price)}</td>
                      <td className="p-3 font-semibold text-emerald-600">{formatInr(row.all_inclusive_price)}</td>
                      <td className="p-3">{row.status}</td>
                    </tr>
                  ))}

                  {/* To Update Rows */}
                  {previewData.to_update.map((row: any, i: number) => (
                    <tr key={`update-${i}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 bg-blue-50/20">
                      <td className="p-3">
                        <span className="px-2 py-0.5 font-bold text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 rounded">
                          UPDATE
                        </span>
                      </td>
                      <td className="p-3 font-semibold">{row.tower_name}</td>
                      <td className="p-3">{row.floor_number}</td>
                      <td className="p-3 font-bold">{row.unit_number}</td>
                      <td className="p-3">{row.bhk} BHK</td>
                      <td className="p-3">{row.super_builtup_area} sq.ft</td>
                      <td className="p-3">
                        {formatInr(row.base_price)}
                        {row.price_delta !== 0 && (
                          <span className={`ml-1 text-[10px] font-bold ${row.price_delta > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ({row.price_delta > 0 ? '+' : ''}{formatInr(row.price_delta)})
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-semibold text-blue-600">{formatInr(row.all_inclusive_price)}</td>
                      <td className="p-3">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Confirm Import Button */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setPreviewData(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800"
              >
                Cancel & Re-upload
              </button>

              <button
                onClick={handleConfirmImport}
                disabled={isProcessing || !previewData.summary.is_safe_to_import}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-bold rounded-xl shadow-md transition-all"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Committing Ingestion...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>
                      Confirm & Ingest {previewData.summary.to_create_count + previewData.summary.to_update_count} Units
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mass Price Revision Modal */}
      {showRevisionModal && (
        <MassPriceRevisionModal
          projectId={projectId}
          projectTitle={projectTitle}
          onClose={() => setShowRevisionModal(false)}
          onSuccess={() => {
            setShowRevisionModal(false);
            if (onImportComplete) onImportComplete();
          }}
        />
      )}
    </div>
  );
}
