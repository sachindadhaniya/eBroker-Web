"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, UserPlus, Shield, Trash2, Mail, Phone, 
  CheckCircle, Briefcase, Building, Layers, AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { store } from "@/redux/store";
import { getApiHost } from "@/utils/apiBase";

const BUILDER_ROLES = [
  { value: "BUILDER_ADMIN", label: "Builder Super Admin (Full Control)" },
  { value: "BUILDER_SALES_MANAGER", label: "Sales Director / Manager (Projects & Lead Quotas)" },
  { value: "BUILDER_SALES_AGENT", label: "Sales Agent (Assigned Leads & Unit Quotes)" },
  { value: "BUILDER_CRM", label: "CRM Officer (Inquiries & Pipeline Dispatch)" },
  { value: "BUILDER_MARKETING", label: "Marketing Lead (Campaigns & Media Assets)" },
  { value: "BUILDER_FINANCE", label: "Finance & Accounts (Installments & Invoices)" },
];

export default function BuilderTeamManagement({ builderId }) {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Form State
  const [identifier, setIdentifier] = useState("");
  const [role, setRole] = useState("BUILDER_SALES_AGENT");
  const [projectIdsInput, setProjectIdsInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (builderId) {
      fetchTeam();
    }
  }, [builderId]);

  const fetchTeam = async () => {
    const token = store.getState()?.User?.jwtToken;
    if (!token) {
      setTeam([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const apiUrl = getApiHost();
      const res = await fetch(`${apiUrl}/api/v1/builders/team?builder_id=${builderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      const json = await res.json();
      if (!json.error && json.data) {
        setTeam(json.data);
      }
    } catch (err) {
      console.error("Failed to load builder team", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      toast.error("Please enter email address or mobile number");
      return;
    }

    const token = store.getState()?.User?.jwtToken;
    if (!token) {
      toast.error("Please sign in to invite team members.");
      return;
    }
    setSubmitting(true);
    try {
      const apiUrl = getApiHost();

      const projectIds = projectIdsInput
        ? projectIdsInput.split(",").map(id => parseInt(id.trim())).filter(id => !isNaN(id))
        : [];

      const res = await fetch(`${apiUrl}/api/v1/builders/team/invite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: JSON.stringify({
          builder_id: builderId,
          identifier: identifier.trim(),
          role: role,
          project_ids: projectIds,
        }),
      });

      const json = await res.json();
      if (!json.error) {
        toast.success("Team member invited successfully!");
        setShowInviteModal(false);
        setIdentifier("");
        setProjectIdsInput("");
        fetchTeam();
      } else {
        toast.error(json.message || "Failed to invite staff member");
      }
    } catch (err) {
      toast.error("An error occurred during invitation");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (staffId) => {
    if (!confirm("Are you sure you want to revoke this staff member's access?")) {
      return;
    }

    const token = store.getState()?.User?.jwtToken;
    if (!token) {
      toast.error("Please sign in to revoke team member access.");
      return;
    }

    try {
      const apiUrl = getApiHost();

      const res = await fetch(`${apiUrl}/api/v1/builders/team/${staffId}?builder_id=${builderId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const json = await res.json();
      if (!json.error) {
        toast.success("Staff member access revoked");
        fetchTeam();
      } else {
        toast.error(json.message || "Failed to revoke access");
      }
    } catch (err) {
      toast.error("An error occurred while revoking staff");
    }
  };

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            <h3 className="text-lg font-bold text-foreground">Builder Team Management & 6-Role RBAC</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your corporate real estate team, assign departmental roles, and scope permissions per project.
          </p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition shadow-sm text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <UserPlus className="w-4 h-4" /> Invite Staff Member
        </button>
      </div>

      {/* Staff List Table */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-start border-collapse">
          <thead>
            <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/50">
              <th className="py-3 px-4 text-start">Staff Member</th>
              <th className="py-3 px-4 text-start">Contact</th>
              <th className="py-3 px-4 text-start">Assigned Role</th>
              <th className="py-3 px-4 text-start">Project Scopes</th>
              <th className="py-3 px-4 text-start">Status</th>
              <th className="py-3 px-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-sm">
            {team.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-muted-foreground">
                  {loading ? "Loading team roster..." : "No team members invited yet. Click 'Invite Staff Member' above."}
                </td>
              </tr>
            ) : (
              team.map((member) => (
                <tr key={member.id} className="hover:bg-muted/40 transition">
                  <td className="py-3 px-4 font-semibold text-foreground">
                    {member.customer?.name || "Corporate Staff"}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground text-xs">
                    {member.customer?.email && <div>{member.customer.email}</div>}
                    {member.customer?.mobile && <div className="text-muted-foreground/80">{member.customer.mobile}</div>}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                      <Shield className="w-3 h-3" />
                      {member.role.replace("BUILDER_", "").replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">
                    {member.project_ids && member.project_ids.length > 0 ? (
                      <span className="font-mono bg-muted px-2 py-0.5 rounded text-foreground">
                        {member.project_ids.length} Projects
                      </span>
                    ) : (
                      <span className="text-muted-foreground">All Projects</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                      member.status === "ACTIVE"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {member.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end">
                    {member.status === "ACTIVE" && (
                      <button
                        onClick={() => handleRevoke(member.id)}
                        className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg hover:bg-destructive/10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        title="Revoke Access"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
          <div className="bg-card text-card-foreground rounded-2xl shadow-soft-lg max-w-lg w-full p-6 border border-border">
            <h3 className="text-lg font-bold text-foreground mb-1">Invite Team Member</h3>
            <p className="text-xs text-muted-foreground mb-5">
              Assign an official corporate role and project scope to your staff member.
            </p>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Email Address or Mobile Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. sales.head@developer.com or 98250..."
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Corporate Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 bg-background text-foreground border border-input rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {BUILDER_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Project Scopes (Optional - comma separated project IDs)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 101, 102 (Leave blank for all company projects)"
                  value={projectIdsInput}
                  onChange={(e) => setProjectIdsInput(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 bg-background text-foreground placeholder:text-muted-foreground border border-input rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none font-mono"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {submitting ? "Sending..." : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
