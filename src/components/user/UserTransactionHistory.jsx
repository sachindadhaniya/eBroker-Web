"use client";

import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { CircleArrowDown, CircleArrowUp, Eye, FileText } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import CustomPagination from "@/components/ui/custom-pagination";
import { useTranslation } from "../context/TranslationContext";
import { downloadPaymentReceiptApi, getUserTransactionDetailsApi } from "@/api/apiRoutes";
import { getFormattedDate } from "@/utils/helperFunction";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
import UploadFileReceiptModal from "../ui/upload-recepit-modal";
import NoDataFound from "../no-data-found/NoDataFound";
import TaxInvoiceViewer from "@/components/billing/TaxInvoiceViewer";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

const statusClasses = {
    success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    approved: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
    pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    rejected: "bg-destructive/10 text-destructive",
    failed: "bg-destructive/10 text-destructive",
};

const buildInvoiceData = (transaction, systemSettings = {}, user = {}) => {
    if (!transaction) return null;
    const taxInv = transaction.tax_invoice || {};
    const hasTaxAmount = Number(transaction.tax_amount || taxInv.total_tax_amount || 0) > 0;
    const isTaxDoc = taxInv.document_type === 'TAX_INVOICE' || transaction.document_type === 'TAX_INVOICE' || hasTaxAmount;
    const isGstRegistered = Boolean(systemSettings?.business_gstin || taxInv.seller_gstin);

    const isPostGst = isTaxDoc || (isGstRegistered && hasTaxAmount);
    const docType = isPostGst ? 'TAX_INVOICE' : 'BILL_OF_SUPPLY';

    const invoiceNumber =
        taxInv.invoice_number ||
        transaction.invoice_number ||
        'Invoice pending';

    const totalAmount = Number(taxInv.total_amount_payable ?? transaction.amount ?? 0);
    const taxAmount = Number(taxInv.total_tax_amount ?? (isPostGst ? (totalAmount * 0.18 / 1.18) : 0));
    const taxableAmount = Number(taxInv.taxable_amount ?? (isPostGst ? (totalAmount - taxAmount) : totalAmount));

    return {
        id: transaction.id,
        invoice_number: invoiceNumber,
        document_type: docType,
        created_at: taxInv.created_at || transaction.created_at,
        seller_legal_name: taxInv.seller_legal_name || systemSettings?.company_name || 'Square29 Realty Platforms Private Limited',
        seller_address: taxInv.seller_address || systemSettings?.company_address || '101, Square29 Tech Park, SG Highway, Ahmedabad, Gujarat 380054',
        seller_pan: taxInv.seller_pan || systemSettings?.business_pan || 'AAECS1234F',
        seller_gstin: isPostGst ? (taxInv.seller_gstin || systemSettings?.business_gstin || '') : '',
        seller_state: taxInv.seller_state || systemSettings?.company_state || 'Gujarat',
        seller_state_code: taxInv.seller_state_code || systemSettings?.company_state_code || '24',
        buyer_name: taxInv.buyer_name || transaction.customer?.name || user?.name || 'Valued Customer',
        buyer_email: taxInv.buyer_email || transaction.customer?.email || user?.email || '',
        buyer_phone: taxInv.buyer_phone || transaction.customer?.mobile || user?.mobile || '',
        buyer_gstin: taxInv.buyer_gstin || user?.gstin || '',
        buyer_state: taxInv.buyer_state || user?.state || 'Gujarat',
        buyer_state_code: taxInv.buyer_state_code || user?.state_code || '24',
        description: taxInv.description || (transaction.package?.name ? `${transaction.package.name} Package` : (transaction.payment_type ? `Platform Subscription - ${transaction.payment_type}` : 'Real Estate Portal Services')),
        sac_code: taxInv.sac_code || '998365',
        taxable_amount: taxableAmount,
        discount_amount: Number(taxInv.discount_amount || 0),
        cgst_amount: Number(taxInv.cgst_amount ?? (isPostGst ? taxAmount / 2 : 0)),
        sgst_amount: Number(taxInv.sgst_amount ?? (isPostGst ? taxAmount / 2 : 0)),
        igst_amount: Number(taxInv.igst_amount ?? 0),
        total_tax_amount: isPostGst ? taxAmount : 0,
        total_amount_payable: totalAmount,
        credit_note_number: taxInv.credit_note_number || null,
    };
};

const getPaymentTypeLabel = (paymentType, t) => {
    switch (paymentType?.toLowerCase()) {
        case "free":
            return t("free");
        case "online payment":
            return t("onlinePayment");
        case "bank transfer":
            return t("bankTransfer");
        default:
            return "-";
    }
};

const UserTransactionHistory = () => {
    const t = useTranslation();
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isPageLoading, setIsPageLoading] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [uploadFileReceiptModal, setUploadFileReceiptModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [isInvoiceViewerOpen, setIsInvoiceViewerOpen] = useState(false);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 10,
    });

    const activeLang = useSelector((state) => state?.LanguageSettings?.active_language);
    const currencySymbol = useSelector((state) => state?.WebSetting?.data?.currency_symbol);
    const user = useSelector((state) => state?.User?.data);
    const systemSettings = useSelector((state) => state?.WebSetting?.data);

    const handleViewInvoice = (transaction) => {
        const formatted = buildInvoiceData(transaction, systemSettings, user);
        setSelectedInvoice(formatted);
        setIsInvoiceViewerOpen(true);
    };

    const fetchTransactions = async (page = 1) => {
        if (page === 1) {
            setIsLoading(true);
        } else {
            setIsPageLoading(true);
        }

        try {
            const offset = (page - 1) * pagination.limit;
            const response = await getUserTransactionDetailsApi({
                offset: offset.toString(),
                limit: pagination.limit.toString(),
            });

            setTransactions(response?.data || []);
            setPagination((current) => ({
                ...current,
                currentPage: page,
                totalPages: Math.ceil((response?.total || 0) / current.limit),
                totalRecords: response?.total || 0,
            }));
        } catch (error) {
            console.error("Error fetching transactions:", error);
            toast.error(t("errorFetchingTransactions"));
        } finally {
            setIsLoading(false);
            setIsPageLoading(false);
        }
    };

    const handleDownloadInvoice = async (transaction) => {
        try {
            const response = await downloadPaymentReceiptApi({
                payment_transaction_id: transaction.id,
            });

            const safeResponse = typeof response === "string" ? response : "";
            const sanitizedHTML = safeResponse.replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "");
            const safeTransactionId = String(transaction?.id ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
            const safeFilenameId = String(transaction?.id ?? "").replace(/[^a-zA-Z0-9_-]/g, "");

            const width = 800;
            const height = 600;
            const left = (window.screen.width - width) / 2;
            const top = (window.screen.height - height) / 2;

            const popup = window.open(
                "",
                "InvoicePopup",
                `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
            );

            if (!popup) {
                alert("Popup blocked. Please enable popups for this site.");
                return;
            }

            popup.document.open();
            popup.document.write(`
                <!DOCTYPE html>
                <html>
                    <head>
                        <title>Invoice - ${safeTransactionId}</title>
                        <meta charset="UTF-8" />
                        <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
                    </head>
                    <body>
                        <div id="invoice-content" style="width: 794px; margin: 0 auto; padding: 0 20px 0 0; box-sizing: border-box;">
                            ${sanitizedHTML}
                        </div>
                        <script>
                            window.onload = function () {
                                const invoice = document.getElementById("invoice-content");

                                html2pdf()
                                    .set({
                                        filename: "invoice-${safeFilenameId}.pdf",
                                        image: { type: "jpeg", quality: 0.98 },
                                        html2canvas: { scale: 2, useCORS: true },
                                        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
                                    })
                                    .from(invoice)
                                    .save()
                                    .then(() => setTimeout(() => window.close(), 1000));
                            };
                        </script>
                    </body>
                </html>
            `);
            popup.document.close();
        } catch (error) {
            console.error("Download invoice error:", error);
            toast.error(t("errorDownloadingInvoice"));
        }
    };

    const handleUploadReceipt = (transaction) => {
        setSelectedTransaction(transaction);
        setUploadFileReceiptModal(true);
    };

    const canUploadReceipt = (transaction) => {
        const paymentType = transaction?.payment_type?.toLowerCase();
        const paymentStatus = transaction?.payment_status?.toLowerCase();

        return paymentType === "bank transfer" && (paymentStatus === "pending" || paymentStatus === "rejected");
    };

    const handleActionClick = (transaction) => {
        if (transaction?.payment_status?.toLowerCase() === "success") {
            handleDownloadInvoice(transaction);
            return;
        }

        if (canUploadReceipt(transaction)) {
            handleUploadReceipt(transaction);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [activeLang]);

    return (
        <div className="overflow-hidden w-full h-full rounded-2xl border border-border bg-card text-card-foreground shadow-card flex flex-col">
            <div className="border-b border-border px-4 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                    <h2 className="text-base font-semibold text-foreground md:text-xl">{t("billingAndInvoices") || t("transactionHistory") || "Billing & Invoices"}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">View and download your official GST Tax Invoices and Bills of Supply (0% GST)</p>
                </div>
            </div>

            <div className="overflow-x-auto px-2 pb-2 pt-3 sm:px-4">
                <Table className="hidden lg:table" parentclassname="!border-none">
                    {transactions?.length > 0 ? (
                        <TableHeader className="bg-muted/70">
                            <TableRow className="!border-b-0 hover:bg-transparent">
                                <TableHead className="w-12 text-start text-sm font-bold text-foreground rounded-s-xl">{t("id")}</TableHead>
                                <TableHead className="w-48 text-start text-sm font-bold text-foreground">{t("transactionId")}</TableHead>
                                <TableHead className="w-24 text-start text-sm font-bold text-foreground">{t("orderId")}</TableHead>
                                <TableHead className="w-44 text-start text-sm font-bold text-foreground">{t("invoice") || "Invoice / Receipt"}</TableHead>
                                <TableHead className="w-28 text-start text-sm font-bold text-foreground">{t("date")}</TableHead>
                                <TableHead className="w-20 text-start text-sm font-bold text-foreground">{t("price")}</TableHead>
                                <TableHead className="w-36 text-start text-sm font-bold text-foreground">{t("paymentMethod")}</TableHead>
                                <TableHead className="w-28 text-start text-sm font-bold text-foreground">{t("status")}</TableHead>
                                <TableHead className="w-28 text-start text-sm font-bold text-foreground rounded-e-xl">{t("action")}</TableHead>
                            </TableRow>
                        </TableHeader>
                    ) : null}

                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: 4 }).map((_, rowIndex) => (
                                <TableRow key={rowIndex} className="border-b border-border hover:bg-transparent">
                                    {Array.from({ length: 9 }).map((_, cellIndex) => (
                                        <TableCell key={cellIndex} className="py-6">
                                            <Skeleton className="h-5 w-full" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : transactions?.length > 0 ? (
                            transactions.map((transaction, index) => {
                                const paymentStatus = transaction?.payment_status?.toLowerCase();
                                const badgeClassName = statusClasses[paymentStatus] || "bg-muted text-muted-foreground";
                                const isSuccess = paymentStatus === "success";
                                const isTaxDoc = transaction?.document_type === 'TAX_INVOICE' ||
                                                 transaction?.tax_invoice?.document_type === 'TAX_INVOICE' ||
                                                 Number(transaction?.tax_amount || transaction?.tax_invoice?.total_tax_amount || 0) > 0;
                                const invoiceNo = transaction?.tax_invoice?.invoice_number || transaction?.invoice_number || 'Invoice pending';

                                return (
                                    <TableRow key={transaction?.id || index} className="border-b border-border hover:bg-muted/30 transition-colors">
                                        <TableCell className="py-5 text-start text-sm font-medium text-muted-foreground">{String(transaction?.id || index + 1).padStart(2, "0")}</TableCell>
                                        <TableCell className="py-5 text-start text-sm break-all text-muted-foreground">{transaction?.transaction_id || "-"}</TableCell>
                                        <TableCell className="py-5 text-start text-sm font-medium text-sky-600 dark:text-sky-400">{transaction?.order_id || "-"}</TableCell>
                                        <TableCell className="py-5 text-start text-sm">
                                            {isSuccess ? (
                                                <div className="flex flex-col gap-1 items-start">
                                                    <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full border ${isTaxDoc ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'}`}>
                                                        {isTaxDoc ? 'Tax Invoice' : 'Bill of Supply (0% GST)'}
                                                    </span>
                                                    <span className="font-mono text-xs text-foreground font-medium">{invoiceNo}</span>
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="py-5 text-start text-sm text-muted-foreground">{getFormattedDate(transaction?.created_at, t)}</TableCell>
                                        <TableCell className="py-5 text-start text-sm text-foreground font-semibold">{currencySymbol || ""}{transaction?.amount ?? "-"}</TableCell>
                                        <TableCell className="py-5 text-start text-sm text-muted-foreground">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-foreground">{getPaymentTypeLabel(transaction?.payment_type, t)}</span>
                                                <span className="text-xs text-muted-foreground">{transaction?.payment_gateway || "-"}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-5 text-start text-sm">
                                            <span className={`inline-flex rounded-lg px-3 py-1 text-xs font-medium capitalize ${badgeClassName}`}>
                                                {paymentStatus ? t(paymentStatus) : "-"}
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-5 text-start text-sm">
                                            <div className="flex items-center gap-2">
                                                {isSuccess ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            aria-label="View Tax Invoice / Bill of Supply"
                                                            title="View Tax Invoice / Bill of Supply"
                                                            onClick={() => handleViewInvoice(transaction)}
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 transition hover:bg-indigo-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            aria-label={t("downloadInvoice")}
                                                            title={t("downloadInvoice")}
                                                            onClick={() => handleActionClick(transaction)}
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-muted text-foreground transition hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        >
                                                            <CircleArrowDown className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                ) : canUploadReceipt(transaction) ? (
                                                    <button
                                                        type="button"
                                                        aria-label={paymentStatus === "pending" ? t("uploadReceipt") : t("reuploadReceipt")}
                                                        title={paymentStatus === "pending" ? t("uploadReceipt") : t("reuploadReceipt")}
                                                        onClick={() => handleActionClick(transaction)}
                                                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-muted text-foreground transition hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    >
                                                        <CircleArrowUp className="h-4 w-4" />
                                                    </button>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <div className="flex mx-auto items-center justify-center gap-2 py-4">
                                <NoDataFound title={t("noTransactionHistoryTitle")} description={t("noTransactionHistoryDescription")} />
                            </div>
                        )}
                    </TableBody>
                </Table>

                <div className="flex flex-col gap-4 lg:hidden">
                    {isLoading ? (
                        Array.from({ length: 4 }).map((_, index) => (
                            <div key={index} className="rounded-xl border border-border bg-card p-4">
                                <div className="flex flex-col gap-3">
                                    {Array.from({ length: 6 }).map((_, rowIndex) => (
                                        <Skeleton key={rowIndex} className="h-5 w-full" />
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : transactions?.length > 0 ? (
                        transactions.map((transaction, index) => {
                            const paymentStatus = transaction?.payment_status?.toLowerCase();
                            const badgeClassName = statusClasses[paymentStatus] || "bg-muted text-muted-foreground";

                            return (
                                <div key={transaction?.id || index} className="rounded-xl border border-border bg-card p-4 shadow-soft-xs">
                                    <div className="flex flex-col gap-3 text-sm">
                                        <div className="flex items-center justify-between border-b border-border/60 pb-2">
                                            <span className="text-muted-foreground">{t("id")}</span>
                                            <span className="font-medium text-foreground">
                                                {String(transaction?.id || index + 1).padStart(2, "0")}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2">
                                            <span className="text-muted-foreground">{t("transactionId")}</span>
                                            <span className="max-w-[65%] break-all text-end text-foreground">{transaction?.transaction_id || "-"}</span>
                                        </div>

                                        <div className="flex items-center justify-between border-b border-border/60 pb-2">
                                            <span className="text-muted-foreground">{t("orderId")}</span>
                                            <span className="text-end font-medium text-sky-600 dark:text-sky-400">{transaction?.order_id || "-"}</span>
                                        </div>

                                        <div className="flex items-center justify-between border-b border-border/60 pb-2">
                                            <span className="text-muted-foreground">{t("date")}</span>
                                            <span className="text-foreground">{getFormattedDate(transaction?.created_at, t)}</span>
                                        </div>

                                        <div className="flex items-center justify-between border-b border-border/60 pb-2">
                                            <span className="text-muted-foreground">{t("price")}</span>
                                            <span className="font-semibold text-foreground">{currencySymbol || ""}{transaction?.amount ?? "-"}</span>
                                        </div>

                                        <div className="flex items-center justify-between border-b border-border/60 pb-2">
                                            <span className="text-muted-foreground">{t("paymentMethod")}</span>
                                            <div className="flex max-w-[65%] flex-col items-end gap-1 text-end">
                                                <span className="text-foreground font-medium">{getPaymentTypeLabel(transaction?.payment_type, t)}</span>
                                                <span className="text-muted-foreground text-xs">{transaction?.payment_gateway || "-"}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between border-b border-border/60 pb-2">
                                            <span className="text-muted-foreground">{t("status")}</span>
                                            <span className={`inline-flex rounded-lg px-3 py-1 font-medium capitalize ${badgeClassName}`}>
                                                {paymentStatus ? t(paymentStatus) : "-"}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-muted-foreground">{t("action")}</span>
                                            <div className="flex items-center gap-2">
                                                {paymentStatus === "success" ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            aria-label="View Tax Invoice / Bill of Supply"
                                                            title="View Tax Invoice / Bill of Supply"
                                                            onClick={() => handleViewInvoice(transaction)}
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 transition hover:bg-indigo-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            aria-label={t("downloadInvoice")}
                                                            title={t("downloadInvoice")}
                                                            onClick={() => handleActionClick(transaction)}
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-muted text-foreground transition hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        >
                                                            <CircleArrowDown className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                ) : canUploadReceipt(transaction) ? (
                                                    <button
                                                        type="button"
                                                        aria-label={paymentStatus === "pending" ? t("uploadReceipt") : t("reuploadReceipt")}
                                                        title={paymentStatus === "pending" ? t("uploadReceipt") : t("reuploadReceipt")}
                                                        onClick={() => handleActionClick(transaction)}
                                                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-muted text-foreground transition hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    >
                                                        <CircleArrowUp className="h-4 w-4" />
                                                    </button>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="flex mx-auto items-center justify-center gap-2 py-4">
                            <NoDataFound title={t("noTransactionHistoryTitle")} description={t("noTransactionHistoryDescription")} />
                        </div>
                    )}
                </div>
            </div>

            {!isLoading && transactions?.length > 0 && (
                <div className={`border-t mt-auto border-border px-4 ${isPageLoading ? "opacity-50" : "opacity-100"}`}>
                    <CustomPagination
                        currentPage={pagination.currentPage}
                        totalItems={pagination.totalRecords}
                        itemsPerPage={pagination.limit}
                        onPageChange={(page) => fetchTransactions(page)}
                        isLoading={isPageLoading}
                        className="!border-0 !rounded-none !px-0 !py-4"
                        translations={{
                            showing: t("showing"),
                            to: t("to"),
                            of: t("of"),
                            entries: t("entries"),
                        }}
                    />
                </div>
            )}

            <UploadFileReceiptModal
                open={uploadFileReceiptModal}
                onClose={() => setUploadFileReceiptModal(false)}
                transaction={selectedTransaction}
                onSuccess={() => fetchTransactions(pagination.currentPage)}
            />

            {/* Tax Invoice & Bill of Supply Viewer Modal */}
            <Dialog open={isInvoiceViewerOpen} onOpenChange={setIsInvoiceViewerOpen}>
                <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 bg-background border border-border rounded-2xl">
                    <DialogHeader className="sr-only">
                        <DialogTitle>Tax Invoice & Bill of Supply Viewer</DialogTitle>
                        <DialogDescription>Statutory tax invoice and bill of supply details</DialogDescription>
                    </DialogHeader>
                    {selectedInvoice && (
                        <TaxInvoiceViewer
                            invoice={selectedInvoice}
                            onPrint={() => window.print()}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default UserTransactionHistory;