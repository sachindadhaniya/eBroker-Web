"use client";

import { useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

const parseValue = (value) => {
    if (!value) return { hour: "", minute: "", period: "AM" };
    const [h, m] = value.split(":");
    const hourNum = parseInt(h, 10);
    const period = hourNum >= 12 ? "PM" : "AM";
    let hour = hourNum % 12;
    if (hour === 0) hour = 12;
    return { hour: String(hour).padStart(2, "0"), minute: m ?? "00", period };
};

const toValue = ({ hour, minute, period }) => {
    let hourNum = parseInt(hour, 10) % 12;
    if (period === "PM") hourNum += 12;
    return `${String(hourNum).padStart(2, "0")}:${minute}`;
};

const formatValue = (value) => {
    const { hour, minute, period } = parseValue(value);
    return `${hour}:${minute} ${period}`;
};

const TimeSelectRow = ({ value, onChange }) => {
    const parts = parseValue(value);

    const handlePartChange = (key, partValue) => {
        const next = { ...parts, [key]: partValue };
        if (!next.hour) next.hour = "12";
        if (!next.minute) next.minute = "00";
        onChange(toValue(next));
    };

    return (
        <div className="flex items-center gap-2">
            <Select value={parts.hour} onValueChange={(v) => handlePartChange("hour", v)}>
                <SelectTrigger className="w-[68px]">
                    <SelectValue placeholder="HH" />
                </SelectTrigger>
                <SelectContent>
                    {HOURS.map((h) => (
                        <SelectItem key={h} value={h}>{h}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <span className="text-muted-foreground">:</span>
            <Select value={parts.minute} onValueChange={(v) => handlePartChange("minute", v)}>
                <SelectTrigger className="w-[68px]">
                    <SelectValue placeholder="MM" />
                </SelectTrigger>
                <SelectContent>
                    {MINUTES.map((m) => (
                        <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select value={parts.period} onValueChange={(v) => handlePartChange("period", v)}>
                <SelectTrigger className="w-[72px]">
                    <SelectValue placeholder="AM" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="AM">AM</SelectItem>
                    <SelectItem value="PM">PM</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
};

export const TimePicker = ({ value, onChange, placeholder, className, "aria-label": ariaLabel }) => {
    const [open, setOpen] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={ariaLabel}
                    className={cn(
                        "flex items-center gap-2 w-full text-left text-sm disabled:cursor-not-allowed disabled:opacity-50",
                        className
                    )}
                >
                    <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className={value ? "" : "text-muted-foreground"}>
                        {value ? formatValue(value) : placeholder}
                    </span>
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-3">
                <TimeSelectRow value={value} onChange={onChange} />
            </PopoverContent>
        </Popover>
    );
};
