"use client";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useQuery, useMutation } from "@tanstack/react-query";
import { portalGet, portalPost, portalError } from "@/api/portalApi";
import BookingRequestForm from "./BookingRequestForm";

export default function PortalInventory({
  projects = [],
  canHold = true,
  role = "builder-team",
}) {
  const token = useSelector((s) => s.User?.jwtToken);
  const userId = useSelector((s) => s.User?.data?.id);
  const [selection, setSelection] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [bookingUnit, setBookingUnit] = useState(null);
  const projectId = projects.some((p) => String(p.id) === selection)
    ? selection
    : String(projects[0]?.id || "");
  const query = useQuery({
    queryKey: ["portalInventory", userId, projectId],
    queryFn: () => portalGet(`projects/${projectId}/tower-stack-matrix`),
    enabled: Boolean(token && projectId),
    retry: false,
    refetchInterval: 60000,
  });
  const hold = useMutation({
    mutationFn: (unit) => portalPost(`units/${unit.id}/hold`),
    onSuccess: (result) => {
      setMessage(
        `Unit held until ${new Date(result.hold_expires_at).toLocaleTimeString()}.`,
      );
      query.refetch();
    },
    onError: () => query.refetch(),
  });
  const units = Object.values(query.data?.matrix || {}).flatMap((floors) =>
    Object.values(floors).flat(),
  );
  const filtered = units.filter(
    (u) =>
      (!status || u.status === status) &&
      String(u.unit_number).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <section id="unit-matrix" className="space-y-4 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground">Unit inventory</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            View project availability and temporarily hold an available unit.
          </p>
        </div>
        <button
          disabled={!projectId || query.isFetching}
          onClick={() => query.refetch()}
          className="rounded-xl border border-border bg-card text-foreground hover:bg-muted px-3 py-2 text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Refresh inventory
        </button>
      </div>
      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Inventory project"
          value={projectId}
          onChange={(e) => {
            setSelection(e.target.value);
            setMessage("");
            hold.reset();
          }}
          className="rounded-xl border border-input bg-background text-foreground px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="" disabled>
            Select project
          </option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title || `Project #${p.id}`}
            </option>
          ))}
        </select>
        <input
          aria-label="Search unit number"
          placeholder="Search unit number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-xl border border-input bg-background text-foreground px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <select
          aria-label="Filter unit status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-input bg-background text-foreground px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All statuses</option>
          {["AVAILABLE", "ON_HOLD", "BOOKED", "SOLD"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {message && (
        <p
          role="status"
          className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          {message}
        </p>
      )}
      {hold.isError && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive"
        >
          {portalError(hold.error)}
        </p>
      )}
      {!projects.length ? (
        <p className="p-8 text-center text-sm text-muted-foreground">
          No projects are assigned to this workspace.
        </p>
      ) : query.isPending ? (
        <p role="status" className="p-8 text-center text-muted-foreground">
          Loading inventory…
        </p>
      ) : query.isError ? (
        <p role="alert" className="rounded-xl bg-destructive/10 border border-destructive/20 p-4 text-destructive">
          {portalError(query.error)}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span>{query.data?.stats?.total_units || 0} total units</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              {query.data?.stats?.available || 0} available
            </span>
            <span className="text-amber-600 dark:text-amber-400">
              {query.data?.stats?.on_hold || 0} on hold
            </span>
            <span>{query.data?.stats?.booked || 0} booked</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {filtered.map((unit) => (
              <article key={unit.id} className="rounded-2xl border border-border bg-card text-card-foreground shadow-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-foreground">Unit {unit.unit_number}</h3>
                  <span
                    className={`rounded-md px-2 py-1 text-[10px] font-semibold ${unit.status === "AVAILABLE" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : unit.status === "ON_HOLD" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300" : "bg-muted text-muted-foreground"}`}
                  >
                    {unit.status.replaceAll("_", " ")}
                  </span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {unit.carpet_area
                    ? `${unit.carpet_area} sq ft`
                    : "Area unavailable"}
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {Number(unit.base_price) > 0
                    ? `₹${Number(unit.base_price).toLocaleString("en-IN")}`
                    : "Price on request"}
                </p>
                {unit.hold_expires_at && (
                  <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                    Hold expires{" "}
                    {new Date(unit.hold_expires_at).toLocaleString()}
                  </p>
                )}
                {canHold && unit.status === "AVAILABLE" && (
                  <button
                    disabled={hold.isPending || query.isFetching}
                    onClick={() => {
                      setMessage("");
                      hold.mutate(unit);
                    }}
                    className="mt-4 w-full rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {hold.isPending && hold.variables?.id === unit.id
                      ? "Holding…"
                      : "Hold for 60 minutes"}
                  </button>
                )}
                {canHold &&
                  unit.status === "ON_HOLD" &&
                  Number(unit.held_by_customer_id) === Number(userId) &&
                  new Date(unit.hold_expires_at) > new Date() && (
                    <button
                      onClick={() => setBookingUnit(unit)}
                      className="mt-3 w-full rounded-xl border border-primary px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Request booking
                    </button>
                  )}
              </article>
            ))}
          </div>
          {!filtered.length && (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No units match this view.
            </p>
          )}
        </>
      )}
      {bookingUnit && token && (
        <BookingRequestForm
          key={bookingUnit.id}
          role={role}
          unit={bookingUnit}
          projectId={projectId}
          onClose={() => setBookingUnit(null)}
          onSuccess={(request) => {
            setBookingUnit(null);
            setMessage(
              `Request ${request.reference} submitted for builder approval. Your hold expiry is unchanged.`,
            );
            query.refetch();
          }}
        />
      )}
    </section>
  );
}
