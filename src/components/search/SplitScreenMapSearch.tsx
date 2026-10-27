import React, { useState, useEffect } from 'react';
import MultiPropertyComparisonModal, { ComparisonItem, DimensionCategory } from './MultiPropertyComparisonModal';

export interface MapCluster {
  cluster_id: string;
  count: number;
  center: { lat: number; lng: number };
  price_label: string;
  min_price: number;
  max_price: number;
}

export interface MapPin {
  id: number;
  type: 'property' | 'project';
  title: string;
  price: number;
  price_label: string;
  position: { lat: number; lng: number };
  bhk?: string;
  area_sqft?: number;
  city?: string;
  address?: string;
  image?: string;
  is_promoted?: boolean;
  is_rera?: boolean;
}

interface SplitScreenMapSearchProps {
  initialCity?: string;
  onSelectProperty?: (id: number) => void;
}

export const SplitScreenMapSearch: React.FC<SplitScreenMapSearchProps> = ({
  initialCity = 'Mumbai',
  onSelectProperty,
}) => {
  const [zoom, setZoom] = useState<number>(12);
  const [clusters, setClusters] = useState<MapCluster[]>([]);
  const [pins, setPins] = useState<MapPin[]>([]);
  const [selectedPin, setSelectedPin] = useState<MapPin | null>(null);
  const [isDrawingPolygon, setIsDrawingPolygon] = useState<boolean>(false);
  const [polygonCoords, setPolygonCoords] = useState<{ lat: number; lng: number }[]>([]);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [compareItems, setCompareItems] = useState<number[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);
  const [comparisonData, setComparisonData] = useState<{
    items: ComparisonItem[];
    dimensions: DimensionCategory[];
    highlights: Record<number, string[]>;
  } | null>(null);

  // Fetch Clusters & Pins from API
  const fetchMapData = async () => {
    try {
      const params = new URLSearchParams({
        city: initialCity,
        zoom: zoom.toString(),
        include_heatmap: showHeatmap ? '1' : '0',
      });

      if (polygonCoords.length >= 3) {
        params.append('polygon', JSON.stringify(polygonCoords));
      }

      const res = await fetch(`/api/v1/search/map-clusters?${params.toString()}`);
      const json = await res.json();
      if (!json.error && json.data) {
        setClusters(json.data.clusters || []);
        setPins(json.data.pins || []);
      }
    } catch (err) {
      console.error('Failed to fetch map clusters', err);
    }
  };

  useEffect(() => {
    fetchMapData();
  }, [zoom, showHeatmap, polygonCoords]);

  // Toggle compare item
  const handleToggleCompare = (id: number) => {
    if (compareItems.includes(id)) {
      setCompareItems(compareItems.filter((i) => i !== id));
    } else {
      if (compareItems.length >= 4) {
        alert('You can compare a maximum of 4 properties at once.');
        return;
      }
      setCompareItems([...compareItems, id]);
    }
  };

  // Launch Compare Modal
  const handleOpenComparison = async () => {
    if (compareItems.length < 2) {
      alert('Please select at least 2 properties to compare.');
      return;
    }

    try {
      const res = await fetch(`/api/v1/search/compare?ids=${compareItems.join(',')}`);
      const json = await res.json();
      if (!json.error && json.data) {
        setComparisonData(json.data);
        setIsCompareOpen(true);
      }
    } catch (err) {
      console.error('Failed to fetch comparison matrix', err);
    }
  };

  return (
    <div className="flex flex-col h-[85vh] w-full bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden shadow-lg">
      {/* Top Map Control Bar */}
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 z-10">
        <div className="flex items-center gap-3">
          <span className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
            Interactive Map Search
          </span>
          <span className="text-xs text-gray-500">
            {clusters.length} Clusters | {pins.length} Price Pills Loaded
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Polygon Draw Mode Toggle */}
          <button
            onClick={() => {
              setIsDrawingPolygon(!isDrawingPolygon);
              if (isDrawingPolygon) setPolygonCoords([]);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              isDrawingPolygon
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ✏️ {isDrawingPolygon ? 'Drawing Active (Click to Finish)' : 'Draw Search Area'}
          </button>

          {/* Heatmap Toggle */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              showHeatmap
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            🔥 {showHeatmap ? 'Heatmap: On' : 'Price Heatmap'}
          </button>

          {/* 4-Way Compare Floating Action Button */}
          {compareItems.length > 0 && (
            <button
              onClick={handleOpenComparison}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-md flex items-center gap-1.5 transition animate-bounce"
            >
              ⚖️ Compare ({compareItems.length}/4)
            </button>
          )}
        </div>
      </div>

      {/* Split-Screen: Map Left / List Right */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Side: Interactive Map & Price-Pill Overlay */}
        <div className="w-7/12 h-full bg-slate-200 relative overflow-hidden flex items-center justify-center border-r border-gray-200">
          {/* Simulated Map Canvas */}
          <div className="absolute inset-0 bg-[#e5e3df] flex items-center justify-center">
            {/* Map Grid Pattern background */}
            <div
              className="w-full h-full opacity-40"
              style={{
                backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            ></div>

            {/* Simulated Street Clusters & Price-Pills */}
            {zoom < 14 ? (
              // Display Server-Side Clusters
              <div className="absolute inset-0 flex flex-wrap items-center justify-around p-12 pointer-events-none">
                {clusters.map((cluster, idx) => (
                  <div
                    key={cluster.cluster_id}
                    onClick={() => setZoom(14)}
                    className="pointer-events-auto cursor-pointer transform hover:scale-110 transition bg-blue-600/90 hover:bg-blue-700 text-white rounded-full w-14 h-14 flex flex-col items-center justify-center shadow-xl border-2 border-white"
                  >
                    <span className="text-xs font-extrabold">{cluster.count}</span>
                    <span className="text-[9px] opacity-90">{cluster.price_label}</span>
                  </div>
                ))}
              </div>
            ) : (
              // Display Individual Price-Pill Pins
              <div className="absolute inset-0 flex flex-wrap items-center justify-around p-8 pointer-events-none">
                {pins.map((pin) => (
                  <div
                    key={pin.id}
                    onClick={() => setSelectedPin(pin)}
                    className={`pointer-events-auto cursor-pointer px-2.5 py-1 rounded-full text-xs font-black shadow-lg border transition transform hover:scale-110 flex items-center gap-1 ${
                      selectedPin?.id === pin.id
                        ? 'bg-gray-900 text-white border-black scale-105'
                        : pin.is_promoted
                        ? 'bg-amber-500 text-white border-amber-600'
                        : 'bg-white text-gray-900 border-gray-300 hover:bg-blue-600 hover:text-white'
                    }`}
                  >
                    <span>{pin.price_label}</span>
                    {pin.is_rera && <span className="text-[9px]">✓</span>}
                  </div>
                ))}
              </div>
            )}

            {/* Polygon Status Toast */}
            {isDrawingPolygon && (
              <div className="absolute top-4 left-4 bg-purple-900/90 text-white text-xs px-3 py-2 rounded-lg shadow-xl backdrop-blur-sm pointer-events-auto">
                <p className="font-bold">Drawing Polygon Boundary</p>
                <p className="text-[11px] text-purple-200">Click corners on map to enclose target search locality.</p>
              </div>
            )}

            {/* Zoom Controls */}
            <div className="absolute bottom-6 right-6 flex flex-col gap-1.5 shadow-md">
              <button
                onClick={() => setZoom((z) => Math.min(18, z + 1))}
                className="w-8 h-8 bg-white hover:bg-gray-100 rounded-t-lg font-bold text-gray-700 text-sm flex items-center justify-center"
              >
                +
              </button>
              <button
                onClick={() => setZoom((z) => Math.max(8, z - 1))}
                className="w-8 h-8 bg-white hover:bg-gray-100 rounded-b-lg font-bold text-gray-700 text-sm flex items-center justify-center"
              >
                -
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Synchronized Listing Feed & Quick Inspection Card */}
        <div className="w-5/12 h-full bg-white overflow-y-auto p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
              Listings in Current Map Area
            </span>
            <span className="text-xs font-semibold text-blue-600">{pins.length} Results</span>
          </div>

          {pins.map((pin) => {
            const isComparing = compareItems.includes(pin.id);
            const isSelected = selectedPin?.id === pin.id;

            return (
              <div
                key={pin.id}
                onClick={() => setSelectedPin(pin)}
                className={`p-3 rounded-xl border transition cursor-pointer flex gap-3 ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/40 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="w-24 h-20 bg-gray-200 rounded-lg overflow-hidden relative flex-shrink-0">
                  {pin.image ? (
                    <img src={pin.image} alt={pin.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Photo</div>
                  )}
                  {pin.is_rera && (
                    <span className="absolute top-1 left-1 bg-green-600 text-white text-[9px] px-1 py-0.2 rounded font-bold">
                      ✓ RERA
                    </span>
                  )}
                </div>

                <div className="flex flex-col justify-between flex-1 min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-semibold text-xs text-gray-900 truncate">{pin.title}</h4>
                      <span className="font-bold text-xs text-blue-700 flex-shrink-0">{pin.price_label}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 truncate mt-0.5">{pin.address || pin.city}</p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-600">
                      {pin.bhk && <span className="bg-gray-100 px-1.5 py-0.5 rounded">{pin.bhk} BHK</span>}
                      {pin.area_sqft && <span>{pin.area_sqft} sq.ft</span>}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between pt-1 mt-1 border-t border-gray-100">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleCompare(pin.id);
                      }}
                      className={`text-[11px] font-semibold flex items-center gap-1 transition ${
                        isComparing ? 'text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isComparing}
                        onChange={() => {}}
                        className="rounded text-blue-600 w-3.5 h-3.5"
                      />
                      Compare
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProperty?.(pin.id);
                      }}
                      className="text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4-Way Comparison Modal */}
      {comparisonData && (
        <MultiPropertyComparisonModal
          isOpen={isCompareOpen}
          onClose={() => setIsCompareOpen(false)}
          items={comparisonData.items}
          dimensions={comparisonData.dimensions}
          highlights={comparisonData.highlights}
          onRemoveItem={(id) => {
            setCompareItems(compareItems.filter((i) => i !== id));
            setComparisonData({
              ...comparisonData,
              items: comparisonData.items.filter((i) => i.id !== id),
            });
          }}
        />
      )}
    </div>
  );
};

export default SplitScreenMapSearch;
