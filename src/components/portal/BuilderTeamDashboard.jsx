"use client";
import { useState } from "react";
import Head from "next/head";
import CustomLink from "@/components/context/CustomLink";
import { useSelector } from "react-redux";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Users,
  CalendarDays,
  Layers,
  QrCode,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { portalGet, portalPost, portalError } from "@/api/portalApi";
import { hasCapability } from "@/utils/rbac";
import PortalInventory from "./PortalInventory";
import PortalLeadDesk from "./PortalLeadDesk";
import PortalBookingDesk from './PortalBookingDesk';

const card = "rounded-2xl border border-border bg-card text-card-foreground shadow-card p-5 sm:p-6";
export default function BuilderTeamDashboard({ showHeader = false, activeView = "all" }) {
  const token = useSelector((state) => state.User?.jwtToken);
  const userId = useSelector((state) => state.User?.data?.id);
  const client = useQueryClient();
  const [qrToken, setQrToken] = useState("");
  const [pin, setPin] = useState("");
  const [project, setProject] = useState("");
  const [formError, setFormError] = useState("");
  const [visitSearch, setVisitSearch] = useState("");
  const dashboard = useQuery({
    queryKey: ["builderTeamDashboard", userId],
    queryFn: () => portalGet("builder-team/dashboard"),
    enabled: Boolean(token),
    retry: false,
  });
  const visits = useQuery({
    queryKey: ["builderTeamVisits", userId],
    queryFn: () => portalGet("site-visits/today"),
    enabled: Boolean(token && dashboard.isSuccess),
    retry: false,
  });
  const checkin = useMutation({
    mutationFn: () =>
      portalPost("site-visits/verify-checkin", {
        qr_token: qrToken.trim() || undefined,
        pin: pin.trim() || undefined,
        project_id: project || undefined,
      }),
    onSuccess: () => {
      setQrToken("");
      setPin("");
      client.invalidateQueries({ queryKey: ["builderTeamVisits", userId] });
      client.invalidateQueries({ queryKey: ["builderTeamDashboard", userId] });
    },
  });
  const data = dashboard.data;
  const metrics = data?.metrics;
  const projects = data?.assigned_projects || [];
  const queue = (visits.data?.visits || []).filter(
    (v) =>
      (!project || String(v.project_id) === project) &&
      `${v.visitor_name} ${v.visitor_phone}`
        .toLowerCase()
        .includes(visitSearch.toLowerCase()),
  );
  return (
    <div className="w-full text-foreground">
      {showHeader && (
        <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur mb-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                <Building2 size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Square29
                </p>
                <p className="font-semibold text-foreground">Builder team workspace</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <CustomLink
                href="/"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft size={15} className="rtl:rotate-180" />
                Home
              </CustomLink>
              <button
                onClick={() => {
                  dashboard.refetch();
                  visits.refetch();
                }}
                disabled={!token || dashboard.isFetching}
                className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground hover:bg-muted disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RefreshCw
                  size={15}
                  className={dashboard.isFetching ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>
        </header>
      )}

      <div className="w-full space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[var(--primary-color)] to-[var(--primary-color-light)] p-6 text-white sm:p-8 shadow-soft-lg">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-purple-100">
                Site sales & operations
              </p>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl text-white">
                {data?.team_member?.name
                  ? `Welcome, ${data.team_member.name}`
                  : "Site Sales & Operations Workspace"}
              </h1>
              <p className="mt-2 text-sm text-purple-100">
                {data?.team_member
                  ? `${data.team_member.builder_name} · ${data.team_member.designation?.replaceAll("_", " ")}`
                  : "Manage your assigned projects, visitors and buyer enquiries."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  dashboard.refetch();
                  visits.refetch();
                }}
                disabled={!token || dashboard.isFetching}
                className="flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/30 backdrop-blur-sm transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <RefreshCw
                  size={15}
                  className={dashboard.isFetching ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>
          <nav
            aria-label="Dashboard sections"
            className="mt-5 flex flex-wrap gap-2"
          >
            {[
              ["/builder-team/scanner", "Visitor Check-in"],
              ["/builder-team/matrix", "Unit Matrix"],
              ["/builder-team/leads", "Lead CRM"],
              ["/builder-team/visits", "Today's Visits"],
              ["/builder-team/spot-holds", "Spot Unit Holds"],
            ].map(([href, title]) => (
              <CustomLink
                key={href}
                href={href}
                className="rounded-xl bg-white/20 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/30 backdrop-blur-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                {title}
              </CustomLink>
            ))}
          </nav>
        </div>
          {!token ? (
            <div className={card}>
              Sign in to access your builder team workspace.
            </div>
          ) : dashboard.isPending ? (
            <div role="status" className={card}>
              Loading your assigned workspace…
            </div>
          ) : dashboard.isError ? (
            <div role="alert" className={`${card} text-destructive`}>
              {portalError(dashboard.error)}
              <button
                onClick={() => dashboard.refetch()}
                className="ms-3 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  [
                    Building2,
                    metrics?.assigned_projects_count,
                    "Assigned projects",
                  ],
                  [
                    Layers,
                    metrics?.available_units_for_sale,
                    "Available units",
                  ],
                  [
                    CalendarDays,
                    metrics?.scheduled_site_visits_today,
                    "Site visits today",
                  ],
                  [Users, metrics?.active_crm_leads, "Assigned CRM leads"],
                ].map(([Icon, value, title]) => (
                  <div key={title} className={card}>
                    <Icon className="mb-3 text-primary" size={22} />
                    <p className="text-2xl font-bold text-foreground">{value ?? "—"}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{title}</p>
                  </div>
                ))}
              </div>
              {(activeView === "all" || activeView === "scanner" || activeView === "visits" || activeView === "checkin") && (
                <section id="gatepass-scanner" className={`${card} scroll-mt-24`}>
                  <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
                    <QrCode size={22} className="text-primary" />
                    Visitor Check-in & Gate-Pass Verification
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Enter the visitor’s gate-pass token or PIN. Only today’s
                    confirmed visits can be checked in.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setFormError("");
                      checkin.reset();
                      if (!qrToken.trim() && !/^\d{4}$/.test(pin.trim())) {
                        setFormError(
                          "Enter a gate-pass token or a four-digit visitor PIN.",
                        );
                        return;
                      }
                      checkin.mutate();
                    }}
                    className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                  >
                    <label className="text-xs font-semibold text-foreground">
                      Project
                      <select
                        value={project}
                        onChange={(e) => setProject(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-input bg-background text-foreground px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="">All assigned projects</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs font-semibold text-foreground">
                      Gate-pass token
                      <input
                        value={qrToken}
                        onChange={(e) => {
                          setQrToken(e.target.value);
                          if (e.target.value) setPin("");
                        }}
                        placeholder="Paste or scan token"
                        className="mt-2 w-full rounded-xl border border-input bg-background text-foreground px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>
                    <label className="text-xs font-semibold text-foreground">
                      Visitor PIN
                      <input
                        inputMode="numeric"
                        maxLength={4}
                        value={pin}
                        onChange={(e) => {
                          setPin(e.target.value.replace(/\D/g, ""));
                          if (e.target.value) setQrToken("");
                        }}
                        placeholder="Four-digit PIN"
                        className="mt-2 w-full rounded-xl border border-input bg-background text-foreground px-3 py-2.5 text-sm tracking-widest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>
                    <button
                      disabled={
                        checkin.isPending ||
                        !hasCapability(data?.capabilities, "verify_checkin")
                      }
                      className="self-end rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {checkin.isPending ? "Verifying…" : "Verify & check in"}
                    </button>
                  </form>
                  {(formError || checkin.isError) && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive"
                    >
                      {formError || portalError(checkin.error)}
                    </p>
                  )}
                  {checkin.isSuccess && (
                    <div
                      role="status"
                      className="mt-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-sm text-emerald-700 dark:text-emerald-300"
                    >
                      <p className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 size={18} />
                        {checkin.data.already_verified
                          ? "Already checked in"
                          : "Check-in confirmed"}
                        : {checkin.data.visitor_name}
                      </p>
                      {checkin.data.channel_partner_protected && (
                        <p className="mt-1">
                          Channel partner protection expires{" "}
                          {new Date(
                            checkin.data.protection_expires_at,
                          ).toLocaleString()}
                          .
                        </p>
                      )}
                    </div>
                  )}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-foreground">Today’s visit queue</h3>
                    <input
                      aria-label="Search visitors"
                      value={visitSearch}
                      onChange={(e) => setVisitSearch(e.target.value)}
                      placeholder="Search visitor or phone"
                      className="rounded-xl border border-input bg-background text-foreground px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  {visits.isPending ? (
                    <p className="py-6 text-sm text-muted-foreground">Loading visits…</p>
                  ) : visits.isError ? (
                    <p role="alert" className="py-4 text-sm text-destructive">
                      {portalError(visits.error)}
                      <button
                        onClick={() => visits.refetch()}
                        className="ms-2 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                      >
                        Retry
                      </button>
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-border rounded-xl border border-border overflow-hidden">
                      {queue.map((v) => (
                        <div
                          key={v.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-4 bg-card hover:bg-muted/50 transition"
                        >
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              {v.visitor_name}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {v.project_title || "Assigned project"} ·{" "}
                              {v.time_slot || "Time not set"} · {v.visitor_phone}
                            </p>
                          </div>
                          <span
                            className={`rounded-md px-2.5 py-1 text-xs font-semibold ${v.status === "VISITED_VERIFIED" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30" : "bg-muted text-muted-foreground"}`}
                          >
                            {v.status?.replaceAll("_", " ")}
                          </span>
                        </div>
                      ))}
                      {!queue.length && (
                        <p className="p-8 text-center text-sm text-muted-foreground">
                          No visits match this view.
                        </p>
                      )}
                    </div>
                  )}
                </section>
              )}

              {(activeView === "all" || activeView === "matrix" || activeView === "spot-holds" || activeView === "floor-plans" || activeView === "projects") && (
                <div className={card}>
                  <PortalInventory
                    projects={projects}
                    canHold={hasCapability(data?.capabilities, "hold_units")}
                  />
                </div>
              )}

              {(activeView === "all" || activeView === "bookings") && (
                <div className={card}><PortalBookingDesk role="builder-team" /></div>
              )}

              {(activeView === "all" || activeView === "leads" || activeView === "followups" || activeView === "broker-walkins") && (
                <div className={card}>
                  <PortalLeadDesk role="builder-team" />
                </div>
              )}
            </>
          )}
        </div>
      </div>
  );
}
