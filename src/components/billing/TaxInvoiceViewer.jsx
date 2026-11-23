import React from 'react';

export default function TaxInvoiceViewer({ invoice, onPrint }) {
  if (!invoice) return null;

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-start border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-gray-900">TAX INVOICE</h1>
          <p className="text-xs text-gray-500 mt-1">Original for Recipient</p>
          <div className="mt-3 text-xs text-gray-600 space-y-0.5">
            <p className="font-bold text-gray-800">{invoice.seller_legal_name || 'Square29 Realty Platforms Private Limited'}</p>
            <p>{invoice.seller_address || '101, Square29 Tech Park, SG Highway, Ahmedabad, Gujarat 380054'}</p>
            <p>GSTIN: <span className="font-mono font-semibold">{invoice.seller_gstin}</span> | State: {invoice.seller_state} (24)</p>
          </div>
        </div>
        <div className="text-right">
          <div className="inline-block rounded-lg bg-gray-100 px-3 py-1 font-mono text-xs font-bold text-gray-800">
            {invoice.invoice_number}
          </div>
          <p className="mt-2 text-xs text-gray-500">Date: {new Date(invoice.created_at).toLocaleDateString('en-IN')}</p>
          {invoice.credit_note_number && (
            <div className="mt-2 inline-block rounded-lg bg-red-50 border border-red-200 px-3 py-1 font-mono text-xs font-bold text-red-600">
              Credit Note: {invoice.credit_note_number}
            </div>
          )}
        </div>
      </div>

      {/* Bill To */}
      <div className="mt-6 border-b border-gray-200 pb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">Billed To (Customer)</h2>
        <div className="mt-2 grid grid-cols-2 gap-4 text-xs text-gray-700">
          <div>
            <p className="font-semibold text-gray-900">{invoice.buyer_name}</p>
            {invoice.buyer_email && <p>{invoice.buyer_email}</p>}
            {invoice.buyer_phone && <p>{invoice.buyer_phone}</p>}
          </div>
          <div>
            <p>State: <span className="font-medium">{invoice.buyer_state} ({invoice.buyer_state_code || '24'})</span></p>
            {invoice.buyer_gstin ? (
              <p className="mt-1 font-bold text-indigo-700">
                GSTIN: <span className="font-mono">{invoice.buyer_gstin}</span> (B2B Credit Eligible)
              </p>
            ) : (
              <p className="text-gray-400">GSTIN: Unregistered (B2C)</p>
            )}
          </div>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="mt-6">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
              <th className="py-2.5 px-3">Description</th>
              <th className="py-2.5 px-3">SAC Code</th>
              <th className="py-2.5 px-3 text-right">Taxable Value</th>
              <th className="py-2.5 px-3 text-right">CGST</th>
              <th className="py-2.5 px-3 text-right">SGST</th>
              <th className="py-2.5 px-3 text-right">IGST</th>
              <th className="py-2.5 px-3 text-right font-bold">Total (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-800">
            <tr>
              <td className="py-3 px-3">
                <p className="font-semibold text-gray-900">{invoice.description}</p>
                <p className="text-gray-400 text-[10px]">Real estate portal advertising & listing SaaS</p>
              </td>
              <td className="py-3 px-3 font-mono">{invoice.sac_code || '997222'}</td>
              <td className="py-3 px-3 text-right">₹{Number(invoice.taxable_amount).toFixed(2)}</td>
              <td className="py-3 px-3 text-right">
                {Number(invoice.cgst_amount) > 0 ? `₹${Number(invoice.cgst_amount).toFixed(2)} (9%)` : '-'}
              </td>
              <td className="py-3 px-3 text-right">
                {Number(invoice.sgst_amount) > 0 ? `₹${Number(invoice.sgst_amount).toFixed(2)} (9%)` : '-'}
              </td>
              <td className="py-3 px-3 text-right">
                {Number(invoice.igst_amount) > 0 ? `₹${Number(invoice.igst_amount).toFixed(2)} (18%)` : '-'}
              </td>
              <td className="py-3 px-3 text-right font-bold">₹{Number(invoice.total_amount_payable).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Summary Totals */}
      <div className="mt-6 flex justify-end border-t border-gray-200 pt-4">
        <div className="w-64 space-y-1.5 text-xs text-gray-600">
          <div className="flex justify-between">
            <span>Base / Taxable Value:</span>
            <span>₹{Number(invoice.taxable_amount).toFixed(2)}</span>
          </div>
          {Number(invoice.discount_amount) > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount:</span>
              <span>-₹{Number(invoice.discount_amount).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Total Tax (18%):</span>
            <span>₹{Number(invoice.total_tax_amount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-black text-gray-900">
            <span>Invoice Total:</span>
            <span>₹{Number(invoice.total_amount_payable).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Legal & Declarations */}
      <div className="mt-8 rounded-xl bg-gray-50 p-4 text-[11px] text-gray-500">
        <p className="font-semibold text-gray-700">Declarations & Terms:</p>
        <p className="mt-1">
          1. Whether reverse charge is applicable: <span className="font-bold">No</span>.
        </p>
        <p>
          2. We declare that this invoice shows the actual price of the goods or services described and that all particulars are true and correct.
        </p>
        <p>
          3. This is a computer-generated tax invoice and does not require a physical signature.
        </p>
      </div>

      {/* Print / Download Button */}
      <div className="mt-6 flex justify-end gap-3 no-print">
        {invoice.id && (
          <a
            href={`${process.env.NEXT_PUBLIC_API_URL || ''}/api/v1/billing/invoices/${invoice.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2.5 text-xs font-bold text-indigo-700 shadow-sm hover:bg-indigo-100"
          >
            ⬇ Download Official GST PDF
          </a>
        )}
        <button
          onClick={onPrint || (() => window.print())}
          className="rounded-xl bg-gray-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-black"
        >
          🖨️ Print / Save as PDF
        </button>
      </div>
    </div>
  );
}
