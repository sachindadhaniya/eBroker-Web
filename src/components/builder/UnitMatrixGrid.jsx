"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FaBuilding, FaCheckCircle, FaLock, FaClock, FaBookmark, FaTimesCircle } from "react-icons/fa";
import { Button } from "@/components/ui/button";

const statusConfig = {
    AVAILABLE: {
        label: "Available",
        bg: "bg-emerald-500 hover:bg-emerald-600 text-white",
        border: "border-emerald-600",
        badge: "bg-emerald-100 text-emerald-800",
        icon: FaCheckCircle,
    },
    HOLD: {
        label: "On Hold",
        bg: "bg-amber-500 hover:bg-amber-600 text-white",
        border: "border-amber-600",
        badge: "bg-amber-100 text-amber-800",
        icon: FaClock,
    },
    RESERVED: {
        label: "Reserved",
        bg: "bg-blue-500 hover:bg-blue-600 text-white",
        border: "border-blue-600",
        badge: "bg-blue-100 text-blue-800",
        icon: FaBookmark,
    },
    BOOKED: {
        label: "Booked",
        bg: "bg-purple-600 hover:bg-purple-700 text-white",
        border: "border-purple-700",
        badge: "bg-purple-100 text-purple-800",
        icon: FaBuilding,
    },
    SOLD: {
        label: "Sold Out",
        bg: "bg-rose-500 text-white opacity-85",
        border: "border-rose-600",
        badge: "bg-rose-100 text-rose-800",
        icon: FaTimesCircle,
    },
    BLOCKED: {
        label: "Blocked",
        bg: "bg-gray-400 text-white",
        border: "border-gray-500",
        badge: "bg-gray-100 text-gray-700",
        icon: FaLock,
    },
};

const UnitMatrixGrid = ({ towers = [], onUnitSelect, onStatusChange }) => {
    const [selectedTowerId, setSelectedTowerId] = useState(towers[0]?.id || null);
    const [selectedUnit, setSelectedUnit] = useState(null);

    const activeTower = useMemo(() => {
        return towers.find((t) => t.id === selectedTowerId) || towers[0] || null;
    }, [towers, selectedTowerId]);

    // Calculate live tower inventory statistics
    const stats = useMemo(() => {
        if (!activeTower || !activeTower.floors) {
            return { total: 0, available: 0, hold: 0, sold: 0, booked: 0 };
        }

        let total = 0, available = 0, hold = 0, sold = 0, booked = 0;

        activeTower.floors.forEach((fl) => {
            (fl.units || []).forEach((u) => {
                total++;
                if (u.status === "AVAILABLE") available++;
                else if (u.status === "HOLD") hold++;
                else if (u.status === "SOLD") sold++;
                else if (u.status === "BOOKED" || u.status === "RESERVED") booked++;
            });
        });

        return {
            total,
            available,
            hold,
            sold,
            booked,
            soldPct: total > 0 ? Math.round((sold / total) * 100) : 0,
        };
    }, [activeTower]);

    const formatCurrency = (amt) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(amt);
    };

    if (!activeTower) {
        return (
            <div className="p-8 text-center bg-gray-50 rounded-xl border border-gray-200">
                <FaBuilding className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-600">No project inventory configured yet.</p>
            </div>
        );
    }

    // Sort floors in descending order (highest floor on top)
    const sortedFloors = [...(activeTower.floors || [])].sort((a, b) => b.floor_number - a.floor_number);

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Header & Tower Selector */}
            <div className="p-5 border-b border-gray-200 bg-gray-50 flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center space-x-2">
                    <FaBuilding className="w-5 h-5 text-primary" />
                    <span className="font-bold text-gray-900 text-base">Interactive Inventory Matrix</span>
                </div>

                {/* Tower Tabs */}
                <div className="flex space-x-2">
                    {towers.map((tower) => (
                        <button
                            key={tower.id}
                            onClick={() => {
                                setSelectedTowerId(tower.id);
                                setSelectedUnit(null);
                            }}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                                activeTower.id === tower.id
                                    ? "bg-primary text-white shadow-sm"
                                    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100"
                            }`}
                        >
                            {tower.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Quick Stats Bar */}
            <div className="bg-gray-900 text-white px-6 py-3 flex flex-wrap justify-between items-center text-xs">
                <div className="flex space-x-6">
                    <span>Total Units: <strong>{stats.total}</strong></span>
                    <span className="text-emerald-400">Available: <strong>{stats.available}</strong></span>
                    <span className="text-amber-400">Hold: <strong>{stats.hold}</strong></span>
                    <span className="text-rose-400">Sold: <strong>{stats.sold} ({stats.soldPct}%)</strong></span>
                </div>

                {/* Legend */}
                <div className="flex items-center space-x-3 mt-2 sm:mt-0">
                    {Object.entries(statusConfig).map(([statusKey, cfg]) => (
                        <div key={statusKey} className="flex items-center space-x-1">
                            <span className={`w-3 h-3 rounded-sm ${cfg.bg}`} />
                            <span className="text-gray-300 text-[11px]">{cfg.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Matrix Elevation View */}
            <div className="p-6 overflow-x-auto">
                <div className="min-w-[640px] space-y-2">
                    {sortedFloors.map((floor) => (
                        <div key={floor.id} className="flex items-center space-x-3">
                            {/* Floor Label Badge */}
                            <div className="w-16 flex-shrink-0 text-right pr-2">
                                <span className="text-xs font-extrabold text-gray-500 font-mono">
                                    {floor.floor_number === 0 ? "GF" : `F-${floor.floor_number}`}
                                </span>
                            </div>

                            {/* Units Row */}
                            <div className="flex flex-wrap gap-2 flex-1">
                                {(floor.units || []).map((unit) => {
                                    const cfg = statusConfig[unit.status] || statusConfig.AVAILABLE;
                                    const isSelected = selectedUnit?.id === unit.id;

                                    return (
                                        <button
                                            key={unit.id}
                                            onClick={() => {
                                                setSelectedUnit(unit);
                                                if (onUnitSelect) onUnitSelect(unit);
                                            }}
                                            className={`h-11 px-3 min-w-[70px] rounded-md font-mono text-xs font-bold transition flex flex-col items-center justify-center shadow-sm ${
                                                cfg.bg
                                            } ${isSelected ? "ring-4 ring-primary ring-offset-2 scale-105" : ""}`}
                                            title={`Unit ${unit.unit_number} - ${cfg.label}`}
                                        >
                                            <span className="leading-tight">{unit.unit_number}</span>
                                            {unit.bhk && (
                                                <span className="text-[10px] opacity-90 font-sans font-normal">
                                                    {unit.bhk} BHK
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Selected Unit Details Modal / Drawer Footer */}
            {selectedUnit && (
                <div className="p-5 bg-gradient-to-r from-gray-50 to-blue-50/40 border-t border-gray-200 flex flex-wrap justify-between items-center gap-4">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-xl bg-white shadow-md border border-gray-200 flex items-center justify-center font-bold text-gray-900 font-mono text-base">
                            {selectedUnit.unit_number}
                        </div>
                        <div>
                            <div className="flex items-center space-x-2">
                                <h4 className="font-bold text-gray-900 text-sm">
                                    Unit {selectedUnit.unit_number} {selectedUnit.bhk ? `(${selectedUnit.bhk} BHK)` : ""}
                                </h4>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${statusConfig[selectedUnit.status]?.badge}`}>
                                    {statusConfig[selectedUnit.status]?.label}
                                </span>
                            </div>
                            <div className="flex space-x-4 text-xs text-gray-500 mt-1">
                                {selectedUnit.carpet_area && <span>Carpet: {selectedUnit.carpet_area} sq.ft.</span>}
                                <span>Total Price: <strong className="text-gray-900">{formatCurrency(selectedUnit.total_price)}</strong></span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons for Unit State Machine */}
                    <div className="flex space-x-2">
                        {selectedUnit.status === "AVAILABLE" && (
                            <Button
                                size="sm"
                                onClick={() => onStatusChange && onStatusChange(selectedUnit.id, "HOLD")}
                                className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                            >
                                Place on 48h Hold
                            </Button>
                        )}
                        {(selectedUnit.status === "AVAILABLE" || selectedUnit.status === "HOLD") && (
                            <Button
                                size="sm"
                                onClick={() => onStatusChange && onStatusChange(selectedUnit.id, "BOOKED")}
                                className="bg-primary hover:bg-primary/90 text-white text-xs font-bold"
                            >
                                Mark Booked
                            </Button>
                        )}
                        {selectedUnit.status === "BOOKED" && (
                            <Button
                                size="sm"
                                onClick={() => onStatusChange && onStatusChange(selectedUnit.id, "SOLD")}
                                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                            >
                                Finalize Sale (Sold)
                            </Button>
                        )}
                        {selectedUnit.status !== "AVAILABLE" && (
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onStatusChange && onStatusChange(selectedUnit.id, "AVAILABLE")}
                                className="text-xs"
                            >
                                Release to Available
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default UnitMatrixGrid;
