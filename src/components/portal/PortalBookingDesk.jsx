"use client";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import CustomLink from "@/components/context/CustomLink";
import { portalGet, portalPost, portalError } from "@/api/portalApi";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const statusStyle = (status) =>
  status === "APPROVED"
    ? "bg-emerald-50 text-emerald-700"
    : status === "PENDING"
      ? "bg-amber-50 text-amber-700"
      : "bg-slate-100 text-slate-600";

function RequestReview({ id, role, userId, canReview, onClose }) {
  const [notes, setNotes] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [message, setMessage] = useState("");
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["bookingRequest", role, userId, id],
    queryFn: () => portalGet(`workspace/${role}/booking-requests/${id}`),
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: (decision) =>
      portalPost(`workspace/${role}/booking-requests/${id}/decision`, {
        decision,
        notes,
        customer_id: customerId || undefined,
      }),
    onSuccess: () => {
      setMessage("Booking request updated.");
      setNotes("");
    },
    onSettled: () =>
      [
        "bookingRequest",
        "bookingRequests",
        "portalInventory",
        "portalLeads",
        "portalLeadHistory",
        "builderTeamDashboard",
        "builderProjects",
      ].forEach((key) => client.invalidateQueries({ queryKey: [key] })),
  });
  const request = query.data?.request;
  const pending = request?.status === "PENDING";
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-review-title"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !mutation.isPending) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 id="request-review-title" className="text-lg font-semibold">
            {request?.reference || "Booking request"}
          </h2>
          <button
            onClick={onClose}
            disabled={mutation.isPending}
            aria-label="Close booking details"
            className="p-2"
          >
            ✕
          </button>
        </div>
        {query.isPending ? (
          <p role="status">Loading booking details…</p>
        ) : query.isError ? (
          <p role="alert" className="text-red-600">
            {portalError(query.error)}
          </p>
        ) : (
          <>
            <div className="rounded-xl border p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{request.buyer_name}</p>
                <span
                  className={`rounded px-2 py-1 text-xs ${statusStyle(request.status)}`}
                >
                  {request.status}
                </span>
              </div>
              <p className="mt-1 text-slate-500">{request.buyer_phone}</p>
              <p className="mt-3">
                {request.project?.title} · Unit {request.unit?.unit_number}
              </p>
              <p className="mt-1">
                Requested base price:{" "}
                <strong>{money(request.base_price)}</strong>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Original hold expiry:{" "}
                {new Date(request.hold_expires_at).toLocaleString()}
              </p>
              {request.notes && (
                <p className="mt-3 whitespace-pre-wrap text-slate-600">
                  {request.notes}
                </p>
              )}
            </div>
            {pending && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  {canReview
                    ? "Approval creates a confirmed booking and its payment schedule. It does not record a payment."
                    : "The builder must approve this request before the original hold expires."}
                </p>
                {canReview && !request.customer_id && (
                  <label className="block text-sm">
                    Registered buyer customer ID (optional)
                    <input
                      type="number"
                      min="1"
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      className="mt-1 w-full rounded-lg border px-3 py-2"
                    />
                    <span className="mt-1 block text-xs text-slate-500">
                      The system first checks for a matching registered phone
                      number. Supply an existing customer ID if needed; its
                      phone must match the buyer.
                    </span>
                  </label>
                )}
                <label className="block text-sm">
                  Review or withdrawal reason
                  <textarea
                    rows={2}
                    maxLength={3000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 w-full rounded-lg border px-3 py-2"
                    placeholder="Required when rejecting or withdrawing"
                  />
                </label>
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    disabled={mutation.isPending || !notes.trim()}
                    onClick={() => mutation.mutate("CANCELLED")}
                    className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Withdraw request
                  </button>
                  {canReview && (
                    <>
                      <button
                        disabled={mutation.isPending || !notes.trim()}
                        onClick={() => mutation.mutate("REJECTED")}
                        className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 disabled:opacity-40"
                      >
                        Reject request
                      </button>
                      <button
                        disabled={mutation.isPending}
                        onClick={() => mutation.mutate("APPROVED")}
                        className="rounded-lg bg-[#7367F0] px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
                      >
                        {mutation.isPending ? "Saving…" : "Approve booking"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
            {mutation.isError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {portalError(mutation.error)}
              </p>
            )}
            {message && (
              <p
                role="status"
                className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
              >
                {message}
              </p>
            )}
            {request.booking && (
              <div className="rounded-xl bg-emerald-50 p-4 text-sm">
                <p className="font-semibold">
                  Confirmed booking: {request.booking.booking_reference}
                </p>
                <p className="mt-1">
                  Total consideration:{" "}
                  {money(request.booking.total_sale_consideration)}
                </p>
                <p>
                  Recorded paid: {money(request.booking.total_amount_paid)} ·
                  Outstanding: {money(request.booking.balance_amount)}
                </p>
              </div>
            )}
            {query.data?.schedules?.length > 0 && (
              <div className="overflow-x-auto">
                <h3 className="mb-2 font-semibold">Payment schedule</h3>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr>
                      {[
                        "Milestone",
                        "Demand",
                        "Paid",
                        "Due date",
                        "Status",
                      ].map((title) => (
                        <th className="border-b px-2 py-2" key={title}>
                          {title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {query.data.schedules.map((s) => (
                      <tr key={s.id}>
                        <td className="border-b px-2 py-2">
                          {s.milestone_name}
                        </td>
                        <td className="border-b px-2 py-2">
                          {money(s.total_demand)}
                        </td>
                        <td className="border-b px-2 py-2">
                          {money(s.amount_paid)}
                        </td>
                        <td className="border-b px-2 py-2">{s.due_date}</td>
                        <td className="border-b px-2 py-2">
                          {s.payment_status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div>
              <h3 className="mb-2 text-sm font-semibold">Request history</h3>
              <ul className="space-y-3 text-xs">
                {query.data?.events?.map((event) => (
                  <li key={event.id}>
                    <p className="font-medium">
                      {event.to_status} ·{" "}
                      {new Date(event.created_at).toLocaleString()}
                    </p>
                    {event.notes && (
                      <p className="mt-1 whitespace-pre-wrap text-slate-500">
                        {event.notes}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PortalBookingDesk({ role = "builder-team" }) {
  const token = useSelector((s) => s.User?.jwtToken);
  const userId = useSelector((s) => s.User?.data?.id);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    setSelected(null);
    setPage(1);
  }, [userId, role]);
  const query = useQuery({
    queryKey: ["bookingRequests", role, userId, status, page],
    queryFn: () =>
      portalGet(`workspace/${role}/booking-requests`, { status, page }),
    enabled: Boolean(token),
    retry: false,
    refetchInterval: 30000,
  });
  const rows = query.data?.requests;
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Booking requests</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track buyer requests and builder decisions against held units.
          </p>
        </div>
        <CustomLink
          href={role === "builder" ? "/builder/matrix" : "/builder-team/matrix"}
          className="rounded-lg bg-[#7367F0] px-4 py-2 text-sm font-semibold text-white"
        >
          Open unit inventory
        </CustomLink>
      </div>
      <div className="flex justify-between gap-3">
        <select
          aria-label="Filter booking requests"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border bg-white px-3 py-2 text-sm"
        >
          <option value="">All requests</option>
          {["PENDING", "APPROVED", "REJECTED", "CANCELLED", "EXPIRED"].map(
            (s) => (
              <option key={s}>{s}</option>
            ),
          )}
        </select>
        <button
          onClick={() => query.refetch()}
          disabled={!token || query.isFetching}
          className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
        >
          Refresh
        </button>
      </div>
      {!token ? (
        <p className="p-8 text-center">Sign in to view booking requests.</p>
      ) : query.isPending ? (
        <p role="status" className="p-8 text-center text-slate-500">
          Loading booking requests…
        </p>
      ) : query.isError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
          {portalError(query.error)}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Request / buyer",
                    "Project / unit",
                    "Base price",
                    "Status",
                    "Hold expiry",
                    "Action",
                  ].map((title) => (
                    <th key={title} className="px-4 py-3">
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows?.data?.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-4">
                      <p className="font-semibold">{r.buyer_name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {r.reference}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p>{r.project?.title}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Unit {r.unit?.unit_number}
                      </p>
                    </td>
                    <td className="px-4 py-4">{money(r.base_price)}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded px-2 py-1 text-xs ${statusStyle(r.status)}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {new Date(r.hold_expires_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => setSelected(r.id)}
                        className="rounded-lg bg-purple-50 px-3 py-2 text-xs font-semibold text-[#7367F0]"
                      >
                        {query.data.can_review && r.status === "PENDING"
                          ? "Review request"
                          : "View details"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows?.data?.length && (
              <p className="p-10 text-center text-sm text-slate-500">
                No booking requests in this view. Start by holding a unit in the
                inventory screen.
              </p>
            )}
          </div>
          <div className="flex justify-between text-sm text-slate-500">
            <p>
              {rows?.total || 0} requests · Page {page} of{" "}
              {rows?.last_page || 1}
            </p>
            <div className="flex gap-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= (rows?.last_page || 1)}
                onClick={() => setPage(page + 1)}
                className="disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
      {token && selected && (
        <RequestReview
          key={selected}
          id={selected}
          role={role}
          userId={userId}
          canReview={query.data?.can_review}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}
