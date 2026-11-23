"use client";

import React, { useState, useEffect } from "react";
import { Layers, Building2, RefreshCw } from "lucide-react";
import dynamic from "next/dynamic";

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
    fetch("/api/v1/projects")
      .then((r) => r.json())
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
      <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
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
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin text-amber-600 mx-auto" />
          <p className="text-xs text-slate-500">Loading architectural floor plans...</p>
        </div>
      ) : projects.length > 0 ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-bold text-slate-800">Select Development Project:</span>
            </div>

            <div className="w-full sm:w-80">
              <select
                value={selectedProjectId || ""}
                onChange={(e) => handleSelectProject(Number(e.target.value))}
                className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.title || proj.name || `Project #${proj.id}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
            <FloorPlanViewer plans={plans} />
          </div>
        </>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
          <div className="p-3 bg-amber-50 text-amber-600 w-12 h-12 rounded-full mx-auto flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Development Projects Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Launch or register your first real estate development project to upload unit floor plans and architectural configurations.
          </p>
        </div>
      )}
    </div>
  );
}
