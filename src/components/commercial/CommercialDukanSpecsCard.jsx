import React from 'react';

export default function CommercialDukanSpecsCard({ specs }) {
  if (!specs) return null;

  const items = [
    {
      label: 'Shutter Width',
      value: specs.shutter_width_ft ? `${specs.shutter_width_ft} Ft Wide` : null,
      icon: '🚪',
      highlight: true,
    },
    {
      label: 'Clear Ceiling Height',
      value: specs.clear_ceiling_height_ft ? `${specs.clear_ceiling_height_ft} Ft Clear` : null,
      icon: '📏',
      highlight: true,
    },
    {
      label: 'Mezzanine / Maliya',
      value: specs.has_mezzanine_maliya ? 'Built / Permissible' : 'Not Available',
      icon: '🪜',
      status: specs.has_mezzanine_maliya ? 'success' : 'neutral',
    },
    {
      label: 'Front Otla Margin',
      value: specs.front_otla_margin_ft ? `${specs.front_otla_margin_ft} Ft Margin` : 'Zero Margin',
      icon: '🅿️',
    },
    {
      label: 'Water & Drainage Point',
      value: specs.has_water_drainage_point ? 'Available Inside' : 'Not Connected',
      icon: '🚰',
      status: specs.has_water_drainage_point ? 'success' : 'neutral',
    },
    {
      label: 'Power Connection',
      value: specs.has_three_phase_power ? '3-Phase Heavy Power' : 'Single Phase',
      icon: '⚡',
      status: specs.has_three_phase_power ? 'success' : 'neutral',
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 my-6">
      <div className="flex items-center gap-2 pb-4 border-b border-slate-800">
        <span className="text-xl">🏪</span>
        <div>
          <h3 className="text-base font-bold text-white">Commercial Dukan / Showroom Micro-Specs</h3>
          <p className="text-xs text-slate-400">Ground-reality shop measurements & commercial utilities</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 mt-5">
        {items.map((item, idx) => (
          <div key={idx} className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base">{item.icon}</span>
              <span className="text-[11px] text-slate-400 font-medium">{item.label}</span>
            </div>
            <div className="text-xs font-bold text-white">
              {item.status === 'success' ? (
                <span className="text-emerald-400">✓ {item.value}</span>
              ) : item.highlight ? (
                <span className="text-indigo-300">{item.value}</span>
              ) : (
                item.value || '—'
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
