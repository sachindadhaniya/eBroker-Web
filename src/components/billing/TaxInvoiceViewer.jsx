import React from 'react';

export default function TaxInvoiceViewer({ invoice, onPrint }) {
  if (!invoice) return null;

  const docType = (invoice.document_type || '').toUpperCase();
  const totalTax = Number(invoice.total_tax_amount || 0);
  const isTaxInvoice = docType === 'TAX_INVOICE' || (!docType && totalTax > 0 && !!invoice.seller_gstin);
  const isBillOfSupply = !isTaxInvoice;

  const headerTitle = isBillOfSupply ? 'BILL OF SUPPLY' : 'TAX INVOICE';
  const headerSubtitle = isBillOfSupply
    ? 'Original for Recipient • (Issued under Section 31(3)(c) of the CGST Act)'
    : 'Original for Recipient';

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-8 shadow-card">
      {/* Header */}
      <div className="flex justify-between items-start border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">{headerTitle}</h1>
          <p className="text-xs text-muted-foreground mt-1">{headerSubtitle}</p>

          {isBillOfSupply && (
            <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              <span className="font-semibold">⚠️ Statutory Disclaimer:</span> Turnover below GST registration threshold. Unregistered supplier not eligible to collect tax on supplies.
            </div>
          )}

          <div className="mt-3 text-xs text-muted-foreground space-y-0.5">
            <p className="font-bold text-foreground">{invoice.seller_legal_name || 'Square29 Realty Platforms Private Limited'}</p>
            <p>{invoice.seller_address || '101, Square29 Tech Park, SG Highway, Ahmedabad, Gujarat 380054'}</p>
            {isBillOfSupply ? (
              <p>
                {invoice.seller_pan ? (
                  <>PAN: <span className="font-mono font-semibold text-foreground">{invoice.seller_pan}</span> | </>
                ) : null}
                State: {invoice.seller_state || ''}{invoice.seller_state_code ? ` (${invoice.seller_state_code})` : ''}
                <span className="ms-2 inline-block rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  Unregistered Supplier (0% GST)
                </span>
              </p>
            ) : (
              <p>
                GSTIN: <span className="font-mono font-semibold text-foreground">{invoice.seller_gstin}</span>
                {invoice.seller_pan && <> | PAN: <span className="font-mono">{invoice.seller_pan}</span></>}
                {' '}| State: {invoice.seller_state || ''}{invoice.seller_state_code ? ` (${invoice.seller_state_code})` : ''}
              </p>
            )}
          </div>
        </div>
        <div className="text-end">
          <div className="inline-block rounded-lg bg-muted px-3 py-1 font-mono text-xs font-bold text-foreground">
            {invoice.invoice_number}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Date: {invoice.created_at ? new Date(invoice.created_at).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN')}
          </p>
          {invoice.credit_note_number && (
            <div className="mt-2 inline-block rounded-lg bg-destructive/10 border border-destructive/30 px-3 py-1 font-mono text-xs font-bold text-destructive">
              Credit Note: {invoice.credit_note_number}
            </div>
          )}
        </div>
      </div>

      {/* Bill To */}
      <div className="mt-6 border-b border-border pb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Billed To (Customer)</h2>
        <div className="mt-2 grid grid-cols-2 gap-4 text-xs text-foreground/80">
          <div>
            <p className="font-semibold text-foreground">{invoice.buyer_name || 'Valued Customer'}</p>
            {invoice.buyer_email && <p>{invoice.buyer_email}</p>}
            {invoice.buyer_phone && <p>{invoice.buyer_phone}</p>}
          </div>
          <div>
            <p>State: <span className="font-medium text-foreground">{invoice.buyer_state || ''}{invoice.buyer_state_code ? ` (${invoice.buyer_state_code})` : ''}</span></p>
            {isTaxInvoice ? (
              invoice.buyer_gstin ? (
                <p className="mt-1 font-bold primaryColor">
                  GSTIN: <span className="font-mono">{invoice.buyer_gstin}</span> (B2B Credit Eligible)
                </p>
              ) : (
                <p className="text-muted-foreground">GSTIN: Unregistered (B2C)</p>
              )
            ) : (
              invoice.buyer_gstin ? (
                <p className="mt-1 text-muted-foreground">
                  Buyer GSTIN: <span className="font-mono">{invoice.buyer_gstin}</span> (No ITC applicable)
                </p>
              ) : (
                <p className="text-muted-foreground">Recipient: Unregistered (B2C)</p>
              )
            )}
          </div>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-start text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/60 text-muted-foreground">
              <th className="py-2.5 px-3">Description</th>
              <th className="py-2.5 px-3">SAC Code</th>
              <th className="py-2.5 px-3 text-end">Taxable Value</th>
              {isTaxInvoice ? (
                <>
                  <th className="py-2.5 px-3 text-end">CGST</th>
                  <th className="py-2.5 px-3 text-end">SGST</th>
                  <th className="py-2.5 px-3 text-end">IGST</th>
                </>
              ) : (
                <>
                  <th className="py-2.5 px-3 text-end">Tax Rate</th>
                  <th className="py-2.5 px-3 text-end">Tax Amount</th>
                </>
              )}
              <th className="py-2.5 px-3 text-end font-bold text-foreground">Total (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-foreground/80">
            <tr>
              <td className="py-3 px-3">
                <p className="font-semibold text-foreground">{invoice.description || 'Subscription Package'}</p>
                <p className="text-muted-foreground text-[10px]">Real estate portal advertising & listing SaaS</p>
              </td>
              <td className="py-3 px-3 font-mono">{invoice.sac_code || '997222'}</td>
              <td className="py-3 px-3 text-end">₹{Number(invoice.taxable_amount || 0).toFixed(2)}</td>
              {isTaxInvoice ? (
                <>
                  <td className="py-3 px-3 text-end">
                    {Number(invoice.cgst_amount) > 0 ? `₹${Number(invoice.cgst_amount).toFixed(2)} (9%)` : '-'}
                  </td>
                  <td className="py-3 px-3 text-end">
                    {Number(invoice.sgst_amount) > 0 ? `₹${Number(invoice.sgst_amount).toFixed(2)} (9%)` : '-'}
                  </td>
                  <td className="py-3 px-3 text-end">
                    {Number(invoice.igst_amount) > 0 ? `₹${Number(invoice.igst_amount).toFixed(2)} (18%)` : '-'}
                  </td>
                </>
              ) : (
                <>
                  <td className="py-3 px-3 text-end text-muted-foreground">0% (Nil)</td>
                  <td className="py-3 px-3 text-end text-muted-foreground">₹0.00</td>
                </>
              )}
              <td className="py-3 px-3 text-end font-bold text-foreground">
                ₹{Number(invoice.total_amount_payable ?? invoice.taxable_amount ?? 0).toFixed(2)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Summary Totals */}
      <div className="mt-6 flex justify-end border-t border-border pt-4">
        <div className="w-64 space-y-1.5 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>{isTaxInvoice ? 'Base / Taxable Value:' : 'Subtotal:'}</span>
            <span>₹{Number(invoice.taxable_amount || 0).toFixed(2)}</span>
          </div>
          {Number(invoice.discount_amount) > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Discount:</span>
              <span>-₹{Number(invoice.discount_amount).toFixed(2)}</span>
            </div>
          )}
          {isTaxInvoice ? (
            <div className="flex justify-between">
              <span>Total Tax (18%):</span>
              <span>₹{Number(invoice.total_tax_amount || 0).toFixed(2)}</span>
            </div>
          ) : (
            <div className="flex justify-between text-muted-foreground/70">
              <span>Total Tax (0%):</span>
              <span>₹0.00</span>
            </div>
          )}
          <div className="flex justify-between border-t border-border pt-2 text-sm font-black text-foreground">
            <span>{isTaxInvoice ? 'Invoice Total:' : 'Total Payable:'}</span>
            <span>₹{Number(invoice.total_amount_payable ?? invoice.taxable_amount ?? 0).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Legal & Declarations */}
      <div className="mt-8 rounded-xl bg-muted/50 border border-border p-4 text-[11px] text-muted-foreground">
        <p className="font-semibold text-foreground">Declarations & Terms:</p>
        {isBillOfSupply ? (
          <>
            <p className="mt-1">
              1. Composition / Unregistered: <span className="font-bold text-foreground">Turnover below GST registration threshold. Unregistered supplier not eligible to collect tax on supplies.</span>
            </p>
            <p>
              2. Whether tax is payable on reverse charge basis: <span className="font-bold text-foreground">No</span>.
            </p>
            <p>
              3. This is a computer-generated Bill of Supply issued in accordance with GST laws and does not require a physical signature.
            </p>
          </>
        ) : (
          <>
            <p className="mt-1">
              1. Whether reverse charge is applicable: <span className="font-bold text-foreground">No</span>.
            </p>
            <p>
              2. We declare that this invoice shows the actual price of the goods or services described and that all particulars are true and correct.
            </p>
            <p>
              3. This is a computer-generated tax invoice and does not require a physical signature.
            </p>
          </>
        )}
      </div>

      {/* Print / Download Button */}
      <div className="mt-6 flex justify-end gap-3 no-print">
        {invoice.id && (
          <a
            href={`${process.env.NEXT_PUBLIC_API_URL || ''}/api/v1/billing/invoices/${invoice.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-primary/30 bg-primary/10 px-5 py-2.5 text-xs font-bold primaryColor shadow-soft-xs hover:bg-primary/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isBillOfSupply ? '⬇ Download Bill of Supply PDF' : '⬇ Download Official GST PDF'}
          </a>
        )}
        <button
          onClick={onPrint || (() => window.print())}
          className="rounded-xl bg-foreground px-5 py-2.5 text-xs font-bold text-background shadow-soft-xs hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          🖨️ Print / Save as PDF
        </button>
      </div>
    </div>
  );
}
