"use client";

import React, { useState, useEffect } from "react";
import { Building, MapPin, Phone, Users, Plus, ShieldCheck, Loader2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { v1Get, v1Post, v1Delete, portalError } from "@/api/portalApi";

export default function AgencyBranchesPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [branches, setBranches] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [newBranch, setNewBranch] = useState({
    name: "",
    city: "Ahmedabad",
    address: "",
    manager: "",
    phone: ""
  });

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const data = await v1Get("agency/branches");
      const list = Array.isArray(data) ? data : data?.data || [];
      if (list.length > 0) {
        setBranches(list.map((b, idx) => ({
          id: b.id,
          name: b.name,
          city: b.city?.name || b.city || "Ahmedabad",
          address: b.address || "",
          manager: b.manager_name || b.manager || "Branch Manager",
          phone: b.phone || "",
          active_agents: b.agents_count ?? 0,
          is_hq: Boolean(b.is_hq || idx === 0)
        })));
      } else {
        setBranches([]);
      }
    } catch (err) {
      console.warn("Could not load branches", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBranch = async (e) => {
    e.preventDefault();
    if (!newBranch.name || !newBranch.address) {
      toast.error("Please fill in branch name and address.");
      return;
    }

    setSaving(true);
    try {
      await v1Post("agency/branches", {
        name: newBranch.name,
        address: newBranch.address,
        phone: newBranch.phone
      });
      setModalOpen(false);
      setNewBranch({ name: "", city: "Ahmedabad", address: "", manager: "", phone: "" });
      fetchBranches();
      toast.success("New branch office added to agency network!");
    } catch (err) {
      toast.error(portalError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBranch = async (id) => {
    try {
      await v1Delete(`agency/branches/${id}`);
      setBranches(branches.filter((b) => b.id !== id));
      toast.success("Branch removed from network.");
    } catch (err) {
      toast.error(portalError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Branch Offices</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              {branches.length} Registered Locations
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Manage multi-city branch offices and regional locations under your corporate agency license.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="w-3.5 h-3.5" /> Add Branch Office
        </button>
      </div>

      {branches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branches.map((b) => (
            <div key={b.id} className="p-5 bg-card border border-border rounded-2xl shadow-card space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{b.name}</h3>
                    <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {b.city}
                    </span>
                  </div>
                </div>

                {b.is_hq && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-primary/10 text-primary border border-primary/20">
                    Head Office
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground bg-muted p-2.5 rounded-xl border border-border">
                {b.address}
              </p>

              <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-primary" /> {b.active_agents} Agents
                </span>
                <span>Manager: <strong className="text-foreground">{b.manager || "Unassigned"}</strong></span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-card rounded-2xl border border-border shadow-card space-y-3">
          <Building className="w-10 h-10 mx-auto text-muted-foreground/50" />
          <h3 className="text-sm font-bold text-foreground">No Branch Offices Registered Yet</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Add regional branches or field offices to organize licensed agents under branch managers.
          </p>
        </div>
      )}

      {/* Add Branch Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl max-w-md w-full p-6 shadow-card border border-border space-y-4">
            <h3 className="font-bold text-base text-foreground">Add New Branch Office</h3>

            <form onSubmit={handleAddBranch} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-foreground block mb-1">Branch Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. West Ahmedabad Regional Office"
                  value={newBranch.name}
                  onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">City</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ahmedabad, Surat, Vadodara"
                  value={newBranch.city}
                  onChange={(e) => setNewBranch({ ...newBranch, city: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Branch Address</label>
                <input
                  type="text"
                  required
                  placeholder="Commercial building, floor, road..."
                  value={newBranch.address}
                  onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Branch Manager / Head</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Partner Name"
                  value={newBranch.manager}
                  onChange={(e) => setNewBranch({ ...newBranch, manager: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-input rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Save Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

