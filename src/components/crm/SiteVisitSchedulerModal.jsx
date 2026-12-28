import React, { useState } from 'react';
import { 
  Calendar, Clock, Car, Users, CheckCircle2, 
  MapPin, X, AlertCircle, Sparkles, MessageSquare 
} from 'lucide-react';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

const TIME_SLOTS = [
  { id: 'slot-1', label: '10:00 AM - 11:30 AM', period: 'Morning (Best for natural daylight)' },
  { id: 'slot-2', label: '11:30 AM - 01:00 PM', period: 'Midday' },
  { id: 'slot-3', label: '02:30 PM - 04:00 PM', period: 'Afternoon' },
  { id: 'slot-4', label: '04:30 PM - 06:00 PM', period: 'Evening (Sunset vista view)' },
];

export default function SiteVisitSchedulerModal({
  isOpen,
  onClose,
  lead = null,
  property = null,
  onConfirmBooking
}) {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0].label);
  const [pickupRequired, setPickupRequired] = useState(false);
  const [pickupAddress, setPickupAddress] = useState('');
  const [attendeesCount, setAttendeesCount] = useState(2);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  if (!isOpen) return null;

  const propertyTitle = property?.title || lead?.propertyTitle || 'Prime Residential Property';
  const propertyLocation = property?.city || lead?.location || '';

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const bookingPayload = {
      lead_id: lead?.id || null,
      property_id: property?.id || lead?.property_id || null,
      visit_date: selectedDate,
      time_slot: selectedSlot,
      pickup_required: pickupRequired,
      pickup_address: pickupRequired ? pickupAddress : null,
      attendees_count: attendeesCount,
    };

    try {
      await onConfirmBooking?.(bookingPayload);
      setBookingConfirmed(true);
    } catch (err) {
      alert(err.message || 'Failed to schedule site visit.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Schedule Site Visit"
        className="bg-card text-card-foreground rounded-2xl max-w-lg w-full p-6 shadow-soft-lg border border-border overflow-hidden relative"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 end-4 p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="w-5 h-5" />
        </button>

        {bookingConfirmed ? (
          /* Confirmation Success Screen */
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-extrabold text-foreground mb-2">
              Site Visit Confirmed!
            </h4>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-6">
              Your appointment for <span className="font-bold text-foreground">{propertyTitle}</span> has been locked for <span className="font-bold text-primary">{selectedDate} ({selectedSlot})</span>.
            </p>

            <div className="bg-muted/60 rounded-2xl p-4 text-start border border-border mb-6 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Visitors:</span>
                <span className="font-bold text-foreground">{attendeesCount} Person(s)</span>
              </div>
              {pickupRequired && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cab Pickup:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Complimentary Cab Arranged</span>
                </div>
              )}
              <div className="flex items-center gap-2 pt-2 border-t border-border text-emerald-700 dark:text-emerald-300">
                <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Confirmation details and property pass sent via WhatsApp!</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl font-bold text-sm bg-primary text-primary-foreground hover:opacity-90 shadow-soft-md transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Done
            </button>
          </div>
        ) : (
          /* Booking Form */
          <form onSubmit={handleBookingSubmit}>
            <div className="mb-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300 mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Free Builder Guided Tour
              </span>
              <h3 className="text-lg font-bold text-foreground">Schedule Physical Site Visit</h3>
              <p className="text-xs text-muted-foreground">
                {propertyTitle} • {propertyLocation}
              </p>
            </div>

            <div className="space-y-4">
              {/* Date Selection */}
              <div>
                <label className="text-xs font-bold text-foreground block mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-primary" /> Select Visit Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  required
                />
              </div>

              {/* Time Slot Radio Selection */}
              <div>
                <label className="text-xs font-bold text-foreground block mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-primary" /> Choose Preferred Time Slot
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = selectedSlot === slot.label;
                    return (
                      <div
                        key={slot.id}
                        onClick={() => setSelectedSlot(slot.label)}
                        className={`p-2.5 rounded-xl border cursor-pointer transition text-xs ${
                          isSelected
                            ? 'border-primary bg-primary/10 text-primary shadow-soft-xs ring-1 ring-primary'
                            : 'border-border bg-muted/40 text-foreground hover:bg-muted'
                        }`}
                      >
                        <div className="font-bold">{slot.label}</div>
                        <div className="text-[10px] text-muted-foreground truncate">{slot.period}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Number of Attendees */}
              <div className="flex items-center justify-between bg-muted/50 p-3 rounded-xl border border-border">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <span className="text-xs font-bold text-foreground block">Number of Visitors</span>
                    <span className="text-[10px] text-muted-foreground">Including family members</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAttendeesCount(prev => Math.max(1, prev - 1))}
                    className="w-7 h-7 rounded-lg bg-card border border-border font-bold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold font-mono px-1 text-foreground">{attendeesCount}</span>
                  <button
                    type="button"
                    onClick={() => setAttendeesCount(prev => Math.min(8, prev + 1))}
                    className="w-7 h-7 rounded-lg bg-card border border-border font-bold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Complimentary Cab Pickup Toggle */}
              <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/25">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <span className="text-xs font-bold text-foreground block">Complimentary AC Cab Pickup</span>
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-300">Free door-to-site cab service</span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={pickupRequired}
                    onChange={(e) => setPickupRequired(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                {pickupRequired && (
                  <div className="mt-2 pt-2 border-t border-emerald-500/20">
                    <label className="text-[10px] font-bold text-foreground block mb-1">
                      Your Pickup Location / Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Near Iscon Cross Roads, Satellite"
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      required={pickupRequired}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Submit Action */}
            <div className="mt-6 pt-4 border-t border-border">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl font-bold text-xs bg-primary text-primary-foreground shadow-soft-md hover:opacity-90 transition-opacity disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isSubmitting ? 'Confirming Appointment...' : 'Confirm Free Site Visit'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
