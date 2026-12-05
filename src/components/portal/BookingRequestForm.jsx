"use client";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { portalGet, portalPost, portalError } from "@/api/portalApi";

export default function BookingRequestForm({
  role,
  unit,
  projectId,
  onClose,
  onSuccess,
}) {
  const userId = useSelector((s) => s.User?.data?.id);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [leadId, setLeadId] = useState("");
  const [notes, setNotes] = useState("");
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["bookingLeads", role, userId, projectId, search, page],
    queryFn: () =>
      portalGet(`workspace/${role}/leads`, {
        project_id: projectId,
        search,
        page,
      }),
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: () =>
      portalPost(`workspace/${role}/booking-requests`, {
        unit_id: unit.id,
        lead_id: leadId,
        notes,
      }),
    onSuccess: (result) => {
      client.invalidateQueries({ queryKey: ["bookingRequests"] });
      onSuccess(result);
    },
  });
  const leads = query.data?.leads;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-form-title"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !mutation.isPending) onClose();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-soft-lg"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="booking-form-title" className="text-lg font-semibold text-foreground">
            Request booking · Unit {unit.unit_number}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            aria-label="Close booking request"
            className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>
        <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5 text-sm">
          <p className="text-foreground">
            Base price:{" "}
            <strong>₹{Number(unit.base_price).toLocaleString("en-IN")}</strong>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Approval is required before the hold expires at{" "}
            {new Date(unit.hold_expires_at).toLocaleString()}. Submitting a
            request does not extend the hold.
          </p>
        </div>
        <div className="flex gap-2">
          <input
            aria-label="Search project leads"
            placeholder="Search buyer name or phone"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-input bg-background text-foreground px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="button"
            onClick={() => {
              setSearch(searchInput);
              setPage(1);
            }}
            className="rounded-xl border border-border bg-card text-foreground hover:bg-muted px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Search
          </button>
        </div>
        <label className="block text-sm font-medium text-foreground">
          Buyer lead
          <select
            required
            value={leadId}
            onChange={(e) => setLeadId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-input bg-background text-foreground px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Select a lead for this project</option>
            {leads?.data?.map((lead) => (
              <option key={lead.id} value={lead.id}>
                {lead.buyer_name || `Lead #${lead.id}`} · {lead.buyer_phone}
              </option>
            ))}
          </select>
        </label>
        {query.isPending && (
          <p role="status" className="text-xs text-muted-foreground">
            Loading assigned leads…
          </p>
        )}
        {query.isError && (
          <p role="alert" className="text-sm text-destructive">
            {portalError(query.error)}{" "}
            <button
              type="button"
              className="underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              onClick={() => query.refetch()}
            >
              Retry
            </button>
          </p>
        )}
        {query.isSuccess && !leads?.data?.length && (
          <p className="text-xs text-muted-foreground">
            No matching project leads. Add or assign a buyer lead in CRM before
            requesting a booking.
          </p>
        )}
        {(leads?.last_page || 1) > 1 && (
          <div className="flex justify-between text-xs text-muted-foreground">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="disabled:opacity-40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
            >
              Previous
            </button>
            <span>
              Page {page} of {leads.last_page}
            </span>
            <button
              type="button"
              disabled={page >= leads.last_page}
              onClick={() => setPage(page + 1)}
              className="disabled:opacity-40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1"
            >
              Next
            </button>
          </div>
        )}
        <label className="block text-sm font-medium text-foreground">
          Notes
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={3000}
            rows={3}
            className="mt-1.5 w-full rounded-xl border border-input bg-background text-foreground px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Buyer requirements or information for the builder"
          />
        </label>
        {mutation.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive"
          >
            {portalError(mutation.error)}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={onClose}
            className="rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Cancel
          </button>
          <button
            disabled={!leadId || mutation.isPending || query.isPending}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {mutation.isPending ? "Submitting…" : "Submit for builder approval"}
          </button>
        </div>
      </form>
    </div>
  );
}
