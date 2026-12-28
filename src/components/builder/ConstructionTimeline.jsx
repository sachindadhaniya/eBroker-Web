import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { CheckCircle2, Clock, Calendar, ShieldCheck, ChevronRight, Eye, HardHat, Camera, RefreshCw } from 'lucide-react';
import { resolveMediaUrl } from '@/utils/apiBase';
import api from '@/api/axiosMiddleware';

export default function ConstructionTimeline({
  projectId,
  stages = [],
  updates = [],
  reraDate = '',
  projectedDate = '',
  overallProgress: suppliedProgress
}) {
  const [activePhoto, setActivePhoto] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    setTimeline(null);
    setLoadFailed(false);
    setLoading(Boolean(projectId));
    if (!projectId) return;
    const controller = new AbortController();
    api.get(`v1/projects/${encodeURIComponent(projectId)}/construction-timeline`, { signal: controller.signal })
      .then(({ data }) => {
        if (!Array.isArray(data?.data?.timeline)) throw new Error('Timeline unavailable');
        if (!controller.signal.aborted) setTimeline(data.data.timeline);
      })
      .catch(() => { if (!controller.signal.aborted) setLoadFailed(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [projectId]);

  const rows = timeline?.length ? timeline : Array.isArray(stages) ? stages : [];
  const timelineStages = rows.map(row => {
    const progress = Number(row.progress_percentage ?? row.progress ?? 0);
    return {
      ...row,
      progress,
      title: row.title || row.milestone_stage || row.name,
      remarks: row.description || row.remarks,
      status: row.status || (progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS'),
      completedDate: row.date_stamped || row.completedDate,
    };
  });
  const overallProgress = suppliedProgress ?? timelineStages[0]?.progress ?? 0;
  const siteUpdates = rows.flatMap(row =>
    (row.formatted_photo_urls || row.photo_urls || []).map(image => ({
      image: resolveMediaUrl(image), title: row.title, description: row.description, date: row.date_stamped,
    }))
  ).concat(updates);

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6">
      {/* Header & Overall Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          {loading && <p role="status">Loading construction updates…</p>}
          {loadFailed && <p role="alert">Live updates unavailable.</p>}
          <h3 className="text-xl font-bold text-foreground">Live Construction Updates & Milestones</h3>
        </div>

        {/* RERA vs Projected Delivery */}
        <div className="flex items-center gap-4 bg-muted/50 p-3 rounded-xl border border-border">
          <div>
            <span className="text-[11px] text-muted-foreground block">RERA Promised Date</span>
            <span className="text-sm font-bold text-foreground">{reraDate}</span>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold block">Projected Handover</span>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{projectedDate}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="my-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <HardHat className="w-4 h-4 text-primary" /> Overall Project Execution Velocity
          </span>
          <span className="text-sm font-extrabold text-primary">{overallProgress}% Completed</span>
        </div>
        <div className="w-full bg-muted h-3 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full rounded-full transition-all duration-700"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* Two Columns: Milestone Stepper + Verified Site Photo Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Vertical Timeline */}
        <div className="lg:col-span-7">
          <h4 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-primary" /> Milestone Tracking
          </h4>

          <div className="relative border-s-2 border-border ms-4 space-y-6">
            {timelineStages.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground text-xs bg-muted/50 rounded-xl">
                No construction stages recorded for this project yet.
              </div>
            ) : (
              timelineStages.map((stage, idx) => {
                const isCompleted = stage.status === 'COMPLETED';
                const isInProgress = stage.status === 'IN_PROGRESS';

                return (
                  <div key={stage.id || idx} className="relative ps-6 group">
                    {/* Bullet indicator */}
                    <div
                      className={`absolute -start-[17px] top-0 w-8 h-8 rounded-full flex items-center justify-center border-2 bg-card transition-all ${
                        isCompleted
                          ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-sm shadow-emerald-500/20'
                          : isInProgress
                          ? 'border-primary text-primary shadow-sm shadow-primary/20 ring-4 ring-primary/10'
                          : 'border-border text-muted-foreground'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 fill-emerald-500/20" />
                      ) : (
                        <span className="text-xs font-bold">{idx + 1}</span>
                      )}
                    </div>

                    {/* Stage Details */}
                    <div className="bg-muted/40 p-3.5 rounded-xl border border-border group-hover:bg-card group-hover:border-primary/40 transition">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h5 className="font-bold text-sm text-foreground">{stage.title}</h5>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            isCompleted
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : isInProgress
                              ? 'bg-primary/15 text-primary'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {isCompleted ? 'Finished' : isInProgress ? `${stage.progress}% Ongoing` : 'Upcoming'}
                        </span>
                      </div>

                      <p className="text-xs text-muted-foreground mb-2">{stage.remarks}</p>

                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>{stage.completedDate || stage.target_date || 'In Progress'}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Site Photo Journal */}
        <div className="lg:col-span-5">
          <h4 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-primary" /> Site Inspection Journal
          </h4>

          <div className="space-y-4">
            {siteUpdates.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground text-xs bg-muted/50 rounded-xl">
                No site inspection photos uploaded yet.
              </div>
            ) : (
              siteUpdates.map((update, idx) => (
              <div
                key={idx}
                className="bg-muted/40 rounded-xl border border-border overflow-hidden hover:shadow-card transition group"
              >
                <div className="relative h-40 w-full overflow-hidden cursor-pointer" onClick={() => setActivePhoto(update.image)}>
                  <Image
                    src={update.image}
                    alt={update.title}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition" />
                  <span className="absolute top-2 start-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-md">
                    {update.date}
                  </span>
                  <div className="absolute bottom-2 end-2 bg-card/90 text-foreground p-1.5 rounded-lg shadow-sm">
                    <Eye className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="p-3">
                  <h6 className="font-bold text-xs text-foreground mb-1">{update.title}</h6>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{update.description}</p>
                </div>
              </div>
              )))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <Image src={resolveMediaUrl(activePhoto)} alt="Site inspection" width={900} height={700} unoptimized className="rounded-xl max-h-[85vh] w-auto object-contain" />
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute -top-10 end-0 text-white text-sm font-bold bg-white/20 px-3 py-1 rounded-lg hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
