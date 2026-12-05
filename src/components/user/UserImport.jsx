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
        <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-muted/40 p-4 md:p-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-lg font-bold text-foreground md:text-2xl">{t("importListings") || "Import Listings"}</h1>
                    <p className="text-xs text-muted-foreground md:text-sm">{t("importListingsDescription") || "Bulk upload properties or projects using CSV or Excel files."}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border">
                <button
                    onClick={() => { setActiveTab("properties"); setFile(null); setResults(null); }}
                    className={`flex-1 border-b-2 py-3 text-center text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        activeTab === "properties"
                            ? "primaryColor border-primary bg-primary/5"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                >
                    {t("properties") || "Properties"}
                </button>
                <button
                    onClick={() => { setActiveTab("projects"); setFile(null); setResults(null); }}
                    className={`flex-1 border-b-2 py-3 text-center text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        activeTab === "projects"
                            ? "border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                >
                    {t("projects") || "Projects"}
                </button>
            </div>

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* Form Box */}
                <form onSubmit={handleUploadSubmit} className="mx-auto flex w-full max-w-2xl flex-col gap-4">
                    <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-4">
                        <span className="text-sm font-medium text-foreground">
                            {activeTab === "properties" ? (t("propertyTemplate") || "Property CSV Template") : (t("projectTemplate") || "Project CSV Template")}
                        </span>
                        <button
                            type="button"
                            onClick={() => handleDownloadTemplate(activeTab)}
                            className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-soft-xs transition-all hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <BiDownload className="text-base text-primary" />
                            {t("downloadTemplate") || "Download Template"}
                        </button>
                    </div>

                    {/* Method Selector tabs */}
                    <div className="flex gap-2 border-b border-border pb-2">
                        <button
                            type="button"
                            onClick={() => { setImportMethod("file"); setResults(null); }}
                            className={`rounded-xl px-4 py-1.5 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                importMethod === "file"
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {t("localFile") || "Local File (PC)"}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setImportMethod("url"); setResults(null); }}
                            className={`rounded-xl px-4 py-1.5 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                importMethod === "url"
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {t("remoteUrl") || "Remote URL"}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setImportMethod("server"); setResults(null); }}
                            className={`rounded-xl px-4 py-1.5 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                importMethod === "server"
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {t("serverPath") || "Server Path"}
                        </button>
                    </div>

                    {importMethod === "file" && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-foreground">{t("uploadFile") || "Upload File"}</label>
                            <div className="relative flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted/30 p-8 transition-all hover:border-primary">
                                <BiUpload className="text-4xl text-muted-foreground" />
                                <div className="text-center">
                                    <span className="block text-sm text-foreground">
                                        {file ? file.name : (t("dragDropOrBrowse") || "Drag and drop your file, or browse")}
                                    </span>
                                    <span className="mt-1 block text-xs text-muted-foreground">
                                        {t("supportedFormats") || "Supports CSV, XLSX, XLS (Max 10MB)"}
                                    </span>
                                </div>
                                <input
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                />
                            </div>
                        </div>
                    )}

                    {importMethod === "url" && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-foreground">{t("remoteCsvUrl") || "Remote CSV/Excel URL"}</label>
                            <input
                                type="url"
                                value={urlInput}
                                onChange={(e) => { setUrlInput(e.target.value); setResults(null); }}
                                placeholder="https://example.com/listings.csv"
                                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground shadow-soft-xs transition-all placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                            <span className="text-xs text-muted-foreground">
                                {t("urlSyncFormatNote") || "URL must download a public CSV or Excel document structure matching the template."}
                            </span>
                        </div>
                    )}

                    {importMethod === "server" && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-foreground">{t("localServerPath") || "Local Server File Path"}</label>
                            <input
                                type="text"
                                value={serverPathInput}
                                onChange={(e) => { setServerPathInput(e.target.value); setResults(null); }}
                                placeholder="storage/imports/listings.csv"
                                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground shadow-soft-xs transition-all placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                            <span className="text-xs text-muted-foreground">
                                {t("serverPathFormatNote") || "Specify file path relative to the server root (e.g. storage/imports/listings.csv) or absolute system path."}
                            </span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isUploading || (importMethod === "file" && !file) || (importMethod === "url" && !urlInput) || (importMethod === "server" && !serverPathInput)}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-white shadow-soft-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isUploading || (importMethod === "file" && !file) || (importMethod === "url" && !urlInput) || (importMethod === "server" && !serverPathInput)
                                ? "cursor-not-allowed bg-muted text-muted-foreground"
                                : activeTab === "properties"
                                ? "primaryBg hover:opacity-90"
                                : "bg-emerald-600 hover:bg-emerald-700"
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
                    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-border bg-muted/30 p-4 md:p-6">
                        <h3 className="flex items-center gap-2 border-b border-border pb-2 text-base font-bold text-foreground">
                            <BiCheckCircle className="text-xl text-emerald-600 dark:text-emerald-400" />
                            {t("importResults") || "Import Summary"}
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col items-center rounded-xl border border-border bg-card p-3">
                                <span className="text-xs font-semibold text-muted-foreground">{t("successfullyImported") || "Successfully Imported"}</span>
                                <span className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">{results.success_count}</span>
                            </div>
                            <div className="flex flex-col items-center rounded-xl border border-border bg-card p-3">
                                <span className="text-xs font-semibold text-muted-foreground">{t("failedImport") || "Failed Items"}</span>
                                <span className="mt-1 text-2xl font-bold text-destructive">{results.failed_count}</span>
                            </div>
                        </div>

                        {results.errors && results.errors.length > 0 && (
                            <div className="flex flex-col gap-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-destructive">{t("errorDetails") || "Error Details"}</h4>
                                <div className="max-h-60 overflow-y-auto overflow-hidden rounded-xl border border-border bg-card">
                                    <table className="w-full border-collapse text-start text-xs">
                                        <thead>
                                            <tr className="border-b border-border bg-muted/60">
                                                <th className="w-16 p-3 font-semibold text-muted-foreground">{t("row") || "Row"}</th>
                                                <th className="w-44 p-3 font-semibold text-muted-foreground">{t("title") || "Title"}</th>
                                                <th className="p-3 font-semibold text-muted-foreground">{t("reason") || "Reason"}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {results.errors.map((err, i) => (
                                                <tr key={i} className="border-b border-border hover:bg-muted/40">
                                                    <td className="p-3 font-medium text-muted-foreground">{err.row}</td>
                                                    <td className="max-w-[150px] truncate p-3 font-semibold text-foreground">{err.title}</td>
                                                    <td className="p-3 font-medium text-destructive">{err.message}</td>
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
                <div className="mx-auto flex w-full max-w-2xl gap-4 rounded-2xl border border-blue-500/25 bg-blue-500/10 p-4 md:p-6">
                    <BiInfoCircle className="mt-0.5 shrink-0 text-2xl text-blue-600 dark:text-blue-400" />
                    <div className="flex flex-col gap-2">
                        <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300">{t("importGuidelinesTitle") || "Import Instructions & Formats"}</h4>
                        <ul className="list-disc space-y-1.5 ps-4 text-xs text-blue-700/90 dark:text-blue-300/90">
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
