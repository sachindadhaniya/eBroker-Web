"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, UserPlus, Shield, Trash2, Mail, Phone, 
  CheckCircle, Briefcase, Building, Layers, AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";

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
    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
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

    setSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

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

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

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
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900">Builder Team Management & 6-Role RBAC</h3>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Manage your corporate real estate team, assign departmental roles, and scope permissions per project.
          </p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition shadow-sm text-sm"
        >
          <UserPlus className="w-4 h-4" /> Invite Staff Member
        </button>
      </div>

      {/* Staff List Table */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50">
              <th className="py-3 px-4">Staff Member</th>
              <th className="py-3 px-4">Contact</th>
              <th className="py-3 px-4">Assigned Role</th>
              <th className="py-3 px-4">Project Scopes</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {team.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-slate-400">
                  {loading ? "Loading team roster..." : "No team members invited yet. Click 'Invite Staff Member' above."}
                </td>
              </tr>
            ) : (
              team.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/50 transition">
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {member.customer?.name || "Corporate Staff"}
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-xs">
                    {member.customer?.email && <div>{member.customer.email}</div>}
                    {member.customer?.mobile && <div className="text-slate-400">{member.customer.mobile}</div>}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                      <Shield className="w-3 h-3" />
                      {member.role.replace("BUILDER_", "").replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500">
                    {member.project_ids && member.project_ids.length > 0 ? (
                      <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                        {member.project_ids.length} Projects
                      </span>
                    ) : (
                      <span className="text-slate-400">All Projects</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                      member.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}>
                      {member.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {member.status === "ACTIVE" && (
                      <button
                        onClick={() => handleRevoke(member.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Invite Team Member</h3>
            <p className="text-xs text-slate-500 mb-5">
              Assign an official corporate role and project scope to your staff member.
            </p>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address or Mobile Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. sales.head@developer.com or 98250..."
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Corporate Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {BUILDER_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project Scopes (Optional - comma separated project IDs)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 101, 102 (Leave blank for all company projects)"
                  value={projectIdsInput}
                  onChange={(e) => setProjectIdsInput(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition"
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
