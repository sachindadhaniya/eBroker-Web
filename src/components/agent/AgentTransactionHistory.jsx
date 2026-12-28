"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  downloadPaymentReceiptApi,
  getUserTransactionDetailsApi,
} from "@/api/apiRoutes";
import { useSelector } from "react-redux";
import { useTranslation } from "../context/TranslationContext";
import { FileText, Eye } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";
import CustomPagination from "@/components/ui/custom-pagination";
import { FaUpload } from "react-icons/fa";
import { getFormattedDate, RejectionTooltip } from "@/utils/helperFunction";
import UploadFileReceiptModal from "../ui/upload-recepit-modal";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";
import TaxInvoiceViewer from "@/components/billing/TaxInvoiceViewer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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
    buyer_name: taxInv.buyer_name || transaction.customer?.name || user?.name || 'Valued Partner',
    buyer_email: taxInv.buyer_email || transaction.customer?.email || user?.email || '',
    buyer_phone: taxInv.buyer_phone || transaction.customer?.mobile || user?.mobile || '',
    buyer_gstin: taxInv.buyer_gstin || user?.gstin || '',
    buyer_state: taxInv.buyer_state || user?.state || 'Gujarat',
    buyer_state_code: taxInv.buyer_state_code || user?.state_code || '24',
    description: taxInv.description || (transaction.package?.name ? `${transaction.package.name} Partner Package` : (transaction.payment_type ? `Platform Fleet Subscription - ${transaction.payment_type}` : 'Real Estate Professional Services')),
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

const AgentTransactionHistory = () => {
  const router = useRouter();
  const t = useTranslation();
  const currentRole = router?.pathname?.includes('/agency') ? 'agency' :
                      router?.pathname?.includes('/builder') ? 'builder' :
                      router?.pathname?.includes('/agent') ? 'agent' : 'all';
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [paymentTypeFilter, setPaymentTypeFilter] = useState("all");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    limit: 10,
  });
  const isRtl = useSSRSafeIsRTL();

  const activeLang = useSelector((state) => state.LanguageSettings.active_language);
  const renderStatusBadge = (status, t) => {
    switch (status?.toLowerCase()) {
      case "success":
      case "approved":
        return (
          <div className="rounded-xl bg-emerald-500/10 px-4 py-2 font-medium capitalize text-emerald-600 dark:text-emerald-400">
            {t("success")}
          </div>
        );
      case "review":
        return (
          <div className="rounded-xl bg-blue-500/10 px-4 py-2 font-medium capitalize text-blue-600 dark:text-blue-400">
            {t("review")}
          </div>
        );
      case "pending":
        return (
          <div className="rounded-xl bg-amber-500/10 px-4 py-2 font-medium capitalize text-amber-600 dark:text-amber-400">
            {t("pending")}
          </div>
        );
      case "rejected":
        return (
          <div className="rounded-xl bg-destructive/10 px-4 py-2 font-medium capitalize text-destructive">
            {t("rejected")}
          </div>
        );
      case "failed":
        return (
          <div className="rounded-xl bg-destructive/10 px-4 py-2 font-medium capitalize text-destructive">
            {t("failed")}
          </div>
        );
      default:
        return (
          <div className="rounded-xl bg-muted px-4 py-2 font-medium capitalize text-muted-foreground">
            {status || "-"}
          </div>
        );
    }
  };

  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [uploadFileReceiptModal, setUploadFileReceiptModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isInvoiceViewerOpen, setIsInvoiceViewerOpen] = useState(false);

  const systemSettings = useSelector((state) => state?.WebSetting?.data);
  const userData = useSelector((state) => state?.User?.data);
  const currencySymbol = systemSettings?.currency_symbol;

  // Fetch transaction data
  const fetchTransactions = async (page = 1, filter = "all") => {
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
        payment_type: filter === "all" ? "" : filter,
        role_context: currentRole,
      });

      const records = Array.isArray(response?.data) ? response.data : [];
      const totalCount = Number(response?.total) || 0;
      setTransactions(records);
      setPagination((prev) => ({
        ...prev,
        currentPage: page,
        totalPages: Math.max(1, Math.ceil(totalCount / (prev.limit || 10))),
        totalRecords: totalCount,
      }));
    } catch (error) {
      console.error("Error fetching transactions:", error);
      toast.error(t("errorFetchingTransactions"));
    } finally {
      setIsLoading(false);
      setIsPageLoading(false);
    }
  };

  // Handle page change
  const handlePageChange = (page) => {
    setIsPageLoading(true);
    fetchTransactions(page, paymentTypeFilter);
  };

  // Handle filter change
  const handleFilterChange = (value) => {
    setPaymentTypeFilter(value);
    fetchTransactions(1, value);
  };


  // Handle download invoice
  const handleDownloadInvoice = async (transaction) => {
    try {
      const response = await downloadPaymentReceiptApi({
        payment_transaction_id: transaction.id,
      });

      // Remove all <script> tags from the response
      const safeResponse = typeof response === "string" ? response : "";
      const sanitizedHTML = safeResponse.replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "");
      const safeTransactionId = String(transaction?.id ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
      const safeFilenameId = String(transaction?.id ?? "").replace(/[^a-zA-Z0-9_-]/g, "");

      // Popup window dimensions and position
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
      // Write sanitized HTML and script loader to popup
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
          <div id="invoice-content" style="width: 794px; margin: 0 auto; padding: 0px 20px 0px 0px; box-sizing: border-box;">
            ${sanitizedHTML}      
          </div>    
            <script>
            window.onload = function () {
              const invoice = document.getElementById("invoice-content");

              const opt = {
                filename: "invoice-${safeFilenameId}.pdf",
                image: { type: "jpeg", quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
              };

              html2pdf()
                .set(opt)
                .from(invoice)
                .save()
                .then(() => {
                  setTimeout(() => {
                    window.close(); // Close popup after download
                  }, 1000);
                })
                .catch((error) => {
                  console.error("Download invoice error:", error);
                });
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



  // Handle upload receipt
  const handleUploadReceipt = (transaction) => {
    // Implementation will depend on your API
    setSelectedTransaction(transaction);
    setUploadFileReceiptModal(true);
  };

  // Initial fetch
  useEffect(() => {
    fetchTransactions();
  }, [activeLang]);

  return (
    <div className="">
      <div className="mb-6 flex flex-col items-start justify-between md:flex-row md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {t("billingAndInvoices") || t("transactionHistory") || "Billing & Invoices"}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">View and download your official GST Tax Invoices and statutory Bills of Supply (0% GST)</p>
        </div>

        <div className="w-full md:w-64">
          <Select value={paymentTypeFilter} onValueChange={handleFilterChange} >
            <SelectTrigger className="bg-card border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <SelectValue placeholder={t("allPaymentTypes")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allPaymentTypes")}</SelectItem>
              <SelectItem value="free">{t("free")}</SelectItem>
              <SelectItem value="online payment">
                {t("onlinePayment")}
              </SelectItem>
              <SelectItem value="bank transfer">{t("bankTransfer")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="rounded-2xl shadow-card border-border bg-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="text-center font-medium">
                    {t("ID")}
                  </TableHead>
                  <TableHead className="text-center font-medium">
                    {t("transactionId")}
                  </TableHead>
                  <TableHead className="text-center font-medium">
                    {t("orderId")}
                  </TableHead>
                  <TableHead className="text-center font-medium">
                    {t("date")}
                  </TableHead>
                  <TableHead className="text-center font-medium">
                    {t("price")}
                  </TableHead>
                  <TableHead className="text-center font-medium">
                    {t("paymentType")}
                  </TableHead>
                  <TableHead className="text-center font-medium">
                    {t("paymentMethod")}
                  </TableHead>
                  <TableHead className="text-center font-medium">
                    {t("status")}
                  </TableHead>
                  <TableHead className="text-center font-medium">
                    {t("invoice")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  // Loading skeleton
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      {Array.from({ length: 9 }).map((_, cellIndex) => (
                        <TableCell key={cellIndex} className="py-4">
                          <Skeleton className="h-6 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : transactions?.length > 0 ? (
                  transactions.map((transaction, index) => (
                    <TableRow key={transaction.id || index}>
                      <TableCell className="text-center">
                        {transaction.id}
                      </TableCell>
                      <TableCell className="text-center">
                        {transaction.transaction_id || "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        {transaction.order_id || "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        {getFormattedDate(transaction.created_at, t)}
                      </TableCell>
                      <TableCell className="text-center">
                        {currencySymbol}
                        {transaction.amount}
                      </TableCell>
                      <TableCell className="text-center">
                        {transaction?.payment_type === "free" ?
                          t("free")
                          : transaction?.payment_type === "online payment" ?
                            t("onlinePayment") :
                            transaction?.payment_type === "bank transfer" ?
                              t("bankTransfer") :
                              null}
                      </TableCell>
                      <TableCell className="text-center">
                        {transaction.payment_gateway || "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          {renderStatusBadge(transaction.payment_status, t)}

                          {transaction.payment_status === "rejected" &&
                            transaction.reject_reason && (
                              <RejectionTooltip
                                reason={transaction.reject_reason}
                                t={t}
                                side={isRtl ? "right" : "left"}
                              />
                            )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {transaction.payment_status === "success" ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    className="border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex h-8 w-8 items-center justify-center rounded-xl hover:bg-indigo-500/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() => {
                                      const inv = buildInvoiceData(transaction, systemSettings, userData);
                                      setSelectedInvoice(inv);
                                      setIsInvoiceViewerOpen(true);
                                    }}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>View Tax Invoice / Bill of Supply</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    className="bg-primary/10 border border-primary/20 text-primary flex h-8 w-8 items-center justify-center rounded-xl hover:bg-primary/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() => {
                                      handleDownloadInvoice(transaction);
                                    }}
                                  >
                                    <FileText className="h-4 w-4" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{t("downloadInvoice")}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        ) : (transaction?.payment_type === "bank transfer" && (transaction.payment_status === "pending" ||
                          transaction.payment_status === "rejected")) ? (
                          <div className="flex items-center justify-center">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    className="bg-primary/10 border border-primary/20 text-primary flex h-8 w-8 items-center justify-center rounded-xl hover:bg-primary/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() =>
                                      handleUploadReceipt(transaction)
                                    }
                                  >
                                    <FaUpload className="h-4 w-4 " />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>
                                    {transaction.payment_status === "pending"
                                      ? t("uploadReceipt")
                                      : t("reuploadReceipt")}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="py-4 text-center">
                      {t("noDataAvailable")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <div
          className={`transition-opacity duration-200 ${isPageLoading ? "opacity-50" : "opacity-100"}`}
        >
          {!isLoading && pagination.totalRecords > pagination.limit && (
            <CustomPagination
              currentPage={pagination.currentPage}
              totalItems={pagination.totalRecords}
              itemsPerPage={pagination.limit}
              onPageChange={handlePageChange}
              isLoading={isPageLoading}
              translations={{
                showing: t("showing"),
                to: t("to"),
                of: t("of"),
                entries: t("entries"),
              }}
            />
          )}
        </div>
      </Card>

      <UploadFileReceiptModal
        open={uploadFileReceiptModal}
        onClose={() => setUploadFileReceiptModal(false)}
        transaction={selectedTransaction}
        onSuccess={() =>
          fetchTransactions(pagination.currentPage, paymentTypeFilter)
        }
      />

      {/* Tax Invoice & Bill of Supply Viewer Modal */}
      <Dialog open={isInvoiceViewerOpen} onOpenChange={setIsInvoiceViewerOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 bg-card border border-border rounded-2xl shadow-card">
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

export default AgentTransactionHistory;
