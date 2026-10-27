import React, { useState } from 'react';
import { CheckCircle2, Clock, Calendar, ShieldCheck, ChevronRight, Eye, HardHat, Camera } from 'lucide-react';

const DEFAULT_STAGES = [
  { id: 1, title: 'Excavation & Piling', status: 'COMPLETED', progress: 100, completedDate: 'Jan 2025', remarks: '100% deep piling completed with load testing.' },
  { id: 2, title: 'Raft Foundation', status: 'COMPLETED', progress: 100, completedDate: 'Mar 2025', remarks: 'M40 grade concrete poured under 3rd-party audit.' },
  { id: 3, title: 'Basement & Podium RCC', status: 'COMPLETED', progress: 100, completedDate: 'Jun 2025', remarks: 'Double basement parking structure casted.' },
  { id: 4, title: 'Tower RCC Structure (18 Floors)', status: 'IN_PROGRESS', progress: 85, completedDate: 'Estimated Nov 2025', remarks: '15th slab casting in progress. Shuttering on 16th floor.' },
  { id: 5, title: 'Internal Brickwork & Plaster', status: 'IN_PROGRESS', progress: 50, completedDate: 'Estimated Feb 2026', remarks: 'AAC block masonry ongoing up to 10th floor.' },
  { id: 6, title: 'MEP (Electrical & Plumbing)', status: 'UPCOMING', progress: 15, completedDate: 'Estimated May 2026', remarks: 'Concealed copper conduits and CPVC piping started.' },
  { id: 7, title: 'Tiles, Paint & Fixtures', status: 'UPCOMING', progress: 0, completedDate: 'Estimated Aug 2026', remarks: 'Vitrified tiles and bathroom sanitary fittings.' },
  { id: 8, title: 'Occupancy Certificate (OC) & Handover', status: 'UPCOMING', progress: 0, completedDate: 'Target Dec 2026', remarks: 'Final fire NOC and municipal OC verification.' }
];

const SITE_UPDATES = [
  {
    month: 'October 2026',
    title: 'Tower A 15th Slab Pouring',
    date: '18 Oct 2026',
    image: 'https://images.unsplash.com/photo-1541888946425-d0fbb186156a?auto=format&fit=crop&w=800&q=80',
    description: 'UltraTech M40 grade concrete cube test passed with 112% characteristic strength.'
  },
  {
    month: 'September 2026',
    title: 'Podium Waterproofing & Fire Lines',
    date: '25 Sep 2026',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
    description: 'Dr. Fixit 3-layer polyurethane waterproofing membrane inspection certified.'
  },
  {
    month: 'August 2026',
    title: 'Brickwork & Duct Insulation',
    date: '12 Aug 2026',
    image: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80',
    description: 'Lightweight AAC blocks installed with high acoustic and thermal insulation.'
  }
];

export default function ConstructionTimeline({
  stages = DEFAULT_STAGES,
  updates = SITE_UPDATES,
  reraDate = '31 Dec 2026',
  projectedDate = '15 Oct 2026',
  overallProgress = 72
}) {
  const [activePhoto, setActivePhoto] = useState(null);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      {/* Header & Overall Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" /> Bureau Veritas Quality Inspected
            </span>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              On Schedule
            </span>
          </div>
          <h3 className="text-xl font-bold text-gray-900">Live Construction Updates & Milestones</h3>
        </div>

        {/* RERA vs Projected Delivery */}
        <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl border border-gray-200">
          <div>
            <span className="text-[11px] text-gray-500 block">RERA Promised Date</span>
            <span className="text-sm font-bold text-gray-800">{reraDate}</span>
          </div>
          <div className="h-8 w-px bg-gray-300" />
          <div>
            <span className="text-[11px] text-emerald-600 font-semibold block">Projected Handover</span>
            <span className="text-sm font-bold text-emerald-700">{projectedDate}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="my-6 p-4 rounded-xl bg-gradient-to-r from-blue-50/70 to-indigo-50/70 border border-blue-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
            <HardHat className="w-4 h-4 text-blue-600" /> Overall Project Execution Velocity
          </span>
          <span className="text-sm font-extrabold text-blue-700">{overallProgress}% Completed</span>
        </div>
        <div className="w-full bg-blue-100 h-3 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full transition-all duration-700"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* Two Columns: Milestone Stepper + Verified Site Photo Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Vertical Timeline */}
        <div className="lg:col-span-7">
          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-600" /> Milestone Tracking
          </h4>

          <div className="relative border-l-2 border-gray-200 ml-4 space-y-6">
            {stages.map((stage, idx) => {
              const isCompleted = stage.status === 'COMPLETED';
              const isInProgress = stage.status === 'IN_PROGRESS';

              return (
                <div key={stage.id || idx} className="relative pl-6 group">
                  {/* Bullet indicator */}
                  <div
                    className={`absolute -left-[17px] top-0 w-8 h-8 rounded-full flex items-center justify-center border-2 bg-white transition-all ${
                      isCompleted
                        ? 'border-emerald-500 text-emerald-600 shadow-sm shadow-emerald-500/20'
                        : isInProgress
                        ? 'border-blue-600 text-blue-600 shadow-sm shadow-blue-500/20 ring-4 ring-blue-50'
                        : 'border-gray-300 text-gray-400'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 fill-emerald-100" />
                    ) : (
                      <span className="text-xs font-bold">{idx + 1}</span>
                    )}
                  </div>

                  {/* Stage Details */}
                  <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-100 group-hover:bg-white group-hover:border-gray-200 transition">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h5 className="font-bold text-sm text-gray-900">{stage.title}</h5>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : isInProgress
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {isCompleted ? 'Finished' : isInProgress ? `${stage.progress}% Ongoing` : 'Upcoming'}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 mb-2">{stage.remarks}</p>

                    <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>{stage.completedDate}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Site Photo Journal */}
        <div className="lg:col-span-5">
          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-blue-600" /> Site Inspection Journal
          </h4>

          <div className="space-y-4">
            {updates.map((update, idx) => (
              <div
                key={idx}
                className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition group"
              >
                <div className="relative h-40 w-full overflow-hidden cursor-pointer" onClick={() => setActivePhoto(update.image)}>
                  <img
                    src={update.image}
                    alt={update.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition" />
                  <span className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-md">
                    {update.date}
                  </span>
                  <div className="absolute bottom-2 right-2 bg-white/90 text-gray-900 p-1.5 rounded-lg shadow-sm">
                    <Eye className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="p-3">
                  <h6 className="font-bold text-xs text-gray-900 mb-1">{update.title}</h6>
                  <p className="text-[11px] text-gray-600 leading-relaxed">{update.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <img src={activePhoto} alt="Site inspection" className="rounded-xl max-h-[85vh] object-contain" />
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute -top-10 right-0 text-white text-sm font-bold bg-white/20 px-3 py-1 rounded-lg hover:bg-white/30"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
