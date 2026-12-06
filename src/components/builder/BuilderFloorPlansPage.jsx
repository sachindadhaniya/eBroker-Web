"use client";

import React, { useState, useEffect } from "react";
import { Layers, Building2, RefreshCw } from "lucide-react";
import dynamic from "next/dynamic";
import api from "@/api/axiosMiddleware";

const FloorPlanViewer = dynamic(
  () => import("./FloorPlanViewer"),
  { ssr: false }
);

export default function BuilderFloorPlansPage() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("v1/projects")
      .then((r) => r.data)
      .then((res) => {
        if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
          setProjects(res.data);
          const first = res.data[0];
          setSelectedProjectId(first.id);
          setPlans(first.floor_plans || []);
        } else {
          setProjects([]);
          setSelectedProjectId(null);
          setPlans([]);
        }
      })
      .catch((e) => {
        console.error(e);
        setProjects([]);
        setPlans([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectProject = (projectId) => {
    setSelectedProjectId(projectId);
    const proj = projects.find((p) => p.id === projectId);
    setPlans(proj?.floor_plans || []);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-3">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            Architectural Blueprints & 2D/3D Layouts
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mb-2">
            Unit Floor Plans & Architectural Configurations
          </h1>
          <p className="text-sm text-amber-200/80 leading-relaxed">
            Manage 2BHK, 3BHK, 4BHK and Penthouse unit layouts, carpet area specifications, and 3D architectural renders for buyer download and website display.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center bg-card text-card-foreground rounded-2xl border border-border shadow-card space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin text-amber-600 dark:text-amber-400 mx-auto" />
          <p className="text-xs text-muted-foreground">Loading architectural floor plans...</p>
        </div>
      ) : projects.length > 0 ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card text-card-foreground p-4 rounded-2xl border border-border shadow-card">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-bold text-foreground">Select Development Project:</span>
            </div>

            <div className="w-full sm:w-80">
              <select
                value={selectedProjectId || ""}
                onChange={(e) => handleSelectProject(Number(e.target.value))}
                className="w-full text-xs font-semibold bg-background border border-input rounded-xl p-2.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.title || proj.name || `Project #${proj.id}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-card">
            <FloorPlanViewer plans={plans} />
          </div>
        </>
      ) : (
        <div className="p-12 text-center bg-card text-card-foreground rounded-2xl border border-border shadow-card space-y-3">
          <div className="p-3 bg-amber-500/15 text-amber-600 dark:text-amber-400 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-foreground">No Development Projects Found</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Launch or register your first real estate development project to upload unit floor plans and architectural configurations.
          </p>
        </div>
      )}
    </div>
  );
}
