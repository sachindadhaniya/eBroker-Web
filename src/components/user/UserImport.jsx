import { useState } from "react";
import { useTranslation } from "../context/TranslationContext";
import { bulkImportPropertiesApi, bulkImportProjectsApi, downloadImportTemplateApi } from "@/api/apiRoutes";
import toast from "react-hot-toast";
import { BiUpload, BiDownload, BiInfoCircle, BiCheckCircle, BiXCircle, BiLoaderAlt } from "react-icons/bi";

export default function UserImport() {
    const t = useTranslation();
    const [activeTab, setActiveTab] = useState("properties");
    const [importMethod, setImportMethod] = useState("file"); // "file", "url", or "server"
    const [file, setFile] = useState(null);
    const [urlInput, setUrlInput] = useState("");
    const [serverPathInput, setServerPathInput] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [results, setResults] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setResults(null);
        }
    };

    const handleDownloadTemplate = async (type) => {
        try {
            const response = await downloadImportTemplateApi(type);
            // Since axios returns res.data, depending on middleware it might be directly in response or response.data
            const blobData = response?.data || response;
            const blob = new Blob([blobData], { type: "text/csv;charset=utf-8;" });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `${type}_import_template.csv`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            toast.success(t("templateDownloaded"));
        } catch (error) {
            console.error(error);
            toast.error(t("somethingWentWrong"));
        }
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();
        if (importMethod === "file" && !file) {
            toast.error(t("pleaseSelectFile") || "Please select a file");
            return;
        }
        if (importMethod === "url" && !urlInput) {
            toast.error("Please enter a remote URL");
            return;
        }
        if (importMethod === "server" && !serverPathInput) {
            toast.error("Please enter a server file path");
            return;
        }

        setIsUploading(true);
        setResults(null);

        try {
            let res;
            let payload = {};
            if (importMethod === "file") {
                payload = { file };
            } else if (importMethod === "url") {
                payload = { url: urlInput };
            } else {
                payload = { server_path: serverPathInput };
            }

            if (activeTab === "properties") {
                res = await bulkImportPropertiesApi(payload);
            } else {
                res = await bulkImportProjectsApi(payload);
            }

            if (res && res.success) {
                setResults(res);
                toast.success(t("importCompleted") || "Import completed successfully.");
            } else {
                toast.error(res?.message || t("importFailed") || "Import failed.");
            }
        } catch (error) {
            console.error(error);
            toast.error(error?.response?.data?.message || t("somethingWentWrong"));
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="flex flex-col rounded-xl md:rounded-2xl border w-full newBorderColor bg-white shadow-sm overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b p-4 md:p-6 newBorderColor bg-gray-50/50">
                <div className="flex flex-col gap-1">
                    <h1 className="text-lg md:text-2xl font-bold brandColor">{t("importListings") || "Import Listings"}</h1>
                    <p className="text-xs md:text-sm text-gray-500">{t("importListingsDescription") || "Bulk upload properties or projects using CSV or Excel files."}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b newBorderColor">
                <button
                    onClick={() => { setActiveTab("properties"); setFile(null); setResults(null); }}
                    className={`flex-1 py-3 text-center text-sm font-semibold transition-all border-b-2 ${
                        activeTab === "properties"
                            ? "border-primary brandColor bg-primary/5"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                >
                    {t("properties") || "Properties"}
                </button>
                <button
                    onClick={() => { setActiveTab("projects"); setFile(null); setResults(null); }}
                    className={`flex-1 py-3 text-center text-sm font-semibold transition-all border-b-2 ${
                        activeTab === "projects"
                            ? "border-success text-success bg-success/5"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                >
                    {t("projects") || "Projects"}
                </button>
            </div>

            <div className="p-4 md:p-6 flex flex-col gap-6">
                {/* Form Box */}
                <form onSubmit={handleUploadSubmit} className="flex flex-col gap-4 max-w-2xl w-full mx-auto">
                    <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <span className="text-sm font-medium text-gray-600">
                            {activeTab === "properties" ? (t("propertyTemplate") || "Property CSV Template") : (t("projectTemplate") || "Project CSV Template")}
                        </span>
                        <button
                            type="button"
                            onClick={() => handleDownloadTemplate(activeTab)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 text-xs font-semibold shadow-sm transition-all"
                        >
                            <BiDownload className="text-base text-primary" />
                            {t("downloadTemplate") || "Download Template"}
                        </button>
                    </div>

                    {/* Method Selector tabs */}
                    <div className="flex gap-2 border-b border-gray-100 pb-2">
                        <button
                            type="button"
                            onClick={() => { setImportMethod("file"); setResults(null); }}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                importMethod === "file"
                                    ? "bg-gray-100 text-gray-800"
                                    : "text-gray-400 hover:text-gray-600"
                            }`}
                        >
                            {t("localFile") || "Local File (PC)"}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setImportMethod("url"); setResults(null); }}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                importMethod === "url"
                                    ? "bg-gray-100 text-gray-800"
                                    : "text-gray-400 hover:text-gray-600"
                            }`}
                        >
                            {t("remoteUrl") || "Remote URL"}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setImportMethod("server"); setResults(null); }}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                importMethod === "server"
                                    ? "bg-gray-100 text-gray-800"
                                    : "text-gray-400 hover:text-gray-600"
                            }`}
                        >
                            {t("serverPath") || "Server Path"}
                        </button>
                    </div>

                    {importMethod === "file" && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-gray-700">{t("uploadFile") || "Upload File"}</label>
                            <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center gap-3 hover:border-primary transition-all bg-gray-50/20">
                                <BiUpload className="text-4xl text-gray-400" />
                                <div className="text-center">
                                    <span className="text-sm text-gray-600 block">
                                        {file ? file.name : (t("dragDropOrBrowse") || "Drag and drop your file, or browse")}
                                    </span>
                                    <span className="text-xs text-gray-400 block mt-1">
                                        {t("supportedFormats") || "Supports CSV, XLSX, XLS (Max 10MB)"}
                                    </span>
                                </div>
                                <input
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                            </div>
                        </div>
                    )}

                    {importMethod === "url" && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-gray-700">{t("remoteCsvUrl") || "Remote CSV/Excel URL"}</label>
                            <input
                                type="url"
                                value={urlInput}
                                onChange={(e) => { setUrlInput(e.target.value); setResults(null); }}
                                placeholder="https://example.com/listings.csv"
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-primary text-sm shadow-sm transition-all"
                            />
                            <span className="text-xs text-gray-400">
                                {t("urlSyncFormatNote") || "URL must download a public CSV or Excel document structure matching the template."}
                            </span>
                        </div>
                    )}

                    {importMethod === "server" && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-gray-700">{t("localServerPath") || "Local Server File Path"}</label>
                            <input
                                type="text"
                                value={serverPathInput}
                                onChange={(e) => { setServerPathInput(e.target.value); setResults(null); }}
                                placeholder="storage/imports/listings.csv"
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-primary text-sm shadow-sm transition-all"
                            />
                            <span className="text-xs text-gray-400">
                                {t("serverPathFormatNote") || "Specify file path relative to the server root (e.g. storage/imports/listings.csv) or absolute system path."}
                            </span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isUploading || (importMethod === "file" && !file) || (importMethod === "url" && !urlInput) || (importMethod === "server" && !serverPathInput)}
                        className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-semibold transition-all shadow-sm ${
                            isUploading || (importMethod === "file" && !file) || (importMethod === "url" && !urlInput) || (importMethod === "server" && !serverPathInput)
                                ? "bg-gray-300 cursor-not-allowed"
                                : activeTab === "properties"
                                ? "primaryBg hover:bg-primary/95"
                                : "bg-success hover:bg-success/95"
                        }`}
                    >
                        {isUploading ? (
                            <>
                                <BiLoaderAlt className="animate-spin text-lg" />
                                {t("importing") || "Importing..."}
                            </>
                        ) : (
                            <>
                                <BiUpload className="text-lg" />
                                {t("startImport") || "Start Bulk Import"}
                            </>
                        )}
                    </button>
                </form>

                {/* Results Logs */}
                {results && (
                    <div className="border border-gray-200 rounded-xl p-4 md:p-6 bg-gray-50/30 max-w-2xl w-full mx-auto flex flex-col gap-4">
                        <h3 className="text-base font-bold text-gray-800 flex items-center gap-2 border-b pb-2">
                            <BiCheckCircle className="text-success text-xl" />
                            {t("importResults") || "Import Summary"}
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white p-3 rounded-lg border border-gray-100 flex flex-col items-center">
                                <span className="text-xs text-gray-500 font-semibold">{t("successfullyImported") || "Successfully Imported"}</span>
                                <span className="text-2xl font-bold text-success mt-1">{results.success_count}</span>
                            </div>
                            <div className="bg-white p-3 rounded-lg border border-gray-100 flex flex-col items-center">
                                <span className="text-xs text-gray-500 font-semibold">{t("failedImport") || "Failed Items"}</span>
                                <span className="text-2xl font-bold text-danger mt-1">{results.failed_count}</span>
                            </div>
                        </div>

                        {results.errors && results.errors.length > 0 && (
                            <div className="flex flex-col gap-2">
                                <h4 className="text-xs font-bold text-danger uppercase tracking-wider">{t("errorDetails") || "Error Details"}</h4>
                                <div className="border border-gray-100 rounded-lg bg-white overflow-hidden max-h-60 overflow-y-auto">
                                    <table className="w-full text-left text-xs border-collapse">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-100">
                                                <th className="p-3 font-semibold text-gray-600 w-16">{t("row") || "Row"}</th>
                                                <th className="p-3 font-semibold text-gray-600 w-44">{t("title") || "Title"}</th>
                                                <th className="p-3 font-semibold text-gray-600">{t("reason") || "Reason"}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {results.errors.map((err, i) => (
                                                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50">
                                                    <td className="p-3 text-gray-500 font-medium">{err.row}</td>
                                                    <td className="p-3 text-gray-800 font-semibold truncate max-w-[150px]">{err.title}</td>
                                                    <td className="p-3 text-danger font-medium">{err.message}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Import Guidelines */}
                <div className="bg-blue-50/30 border border-blue-100 rounded-xl p-4 md:p-6 max-w-2xl w-full mx-auto flex gap-4">
                    <BiInfoCircle className="text-blue-500 text-2xl shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-2">
                        <h4 className="text-sm font-bold text-blue-900">{t("importGuidelinesTitle") || "Import Instructions & Formats"}</h4>
                        <ul className="text-xs text-blue-800/80 list-disc pl-4 space-y-1.5">
                            <li>{t("guidelineAssignToEmail") || "Use assign_to_email to sync listings to specific agents/users. Defaults to your profile if empty."}</li>
                            <li>{t("guidelineNearbyFacilities") || "Add nearby facilities using nearby_<facility_name> headers (e.g. nearby_School) with distances (e.g. 500m). New facilities sync to templates automatically."}</li>
                            <li>{t("guidelineCategory") || "Ensure Category matches existing names exactly."}</li>
                            <li>{t("guidelinePropertyType") || "Property Type values must be one of: sell, rent, sold, rented."}</li>
                            <li>{t("guidelineProjectType") || "Project Type values must be one of: upcoming, under_construction."}</li>
                            <li>{t("guidelineParameters") || "For custom dynamic parameters, prepend header names with 'param_'. Example: param_Bedrooms."}</li>
                            <li>{t("guidelinePremium") || "Premium property flag accepts 0 (false) or 1 (true)."}</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
