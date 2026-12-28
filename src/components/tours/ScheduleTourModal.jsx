import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { FiCalendar, FiClock, FiVideo, FiMapPin, FiUser, FiCheckCircle, FiX } from 'react-icons/fi';
import api from '@/api/axiosMiddleware';

export default function ScheduleTourModal({ isOpen, onClose, property }) {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const [tourType, setTourType] = useState('in_person'); // 'in_person' | 'video'
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState('10:00 AM - 11:30 AM');
  const [pickupRequired, setPickupRequired] = useState(false);
  const [pickupAddress, setPickupAddress] = useState('');
  const [attendees, setAttendees] = useState(2);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const frame = requestAnimationFrame(() => {
      const focusable = dialogRef.current?.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusable && typeof focusable.focus === 'function') {
        focusable.focus();
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const timeSlots = [
    '09:30 AM - 11:00 AM',
    '11:30 AM - 01:00 PM',
    '02:30 PM - 04:00 PM',
    '04:30 PM - 06:00 PM',
  ];

  const handleSchedule = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Endpoint handles both standard site visits and video visits
      const endpoint = tourType === 'video'
        ? 'v1/nri/schedule-video-visit'
        : 'v1/crm/site-visits';

      const payload = {
        property_id: property?.id,
        project_id: property?.project_id || null,
        visit_date: selectedDate,
        time_slot: selectedSlot,
        tour_type: tourType,
        pickup_required: tourType === 'in_person' ? pickupRequired : false,
        pickup_address: pickupRequired ? pickupAddress : null,
        attendees_count: attendees,
        notes: notes,
      };

      const res = await api.post(endpoint, payload);
      if (res?.data?.error === true) {
        throw new Error(res?.data?.message || 'Failed to schedule tour.');
      }

      const reference =
        res?.data?.data?.reference ||
        (res?.data?.data?.id ? `TOUR-${res.data.data.id}` : `TOUR-${Math.floor(100000 + Math.random() * 900000)}`);

      setConfirmed(true);
      setBookingDetails({
        reference,
        date: selectedDate,
        slot: selectedSlot,
        type: tourType === 'video' ? 'Live Video Walkthrough' : 'In-Person Guided Tour',
        propertyTitle: property?.title || 'Property Tour',
      });
      setLoading(false);
      toast.success(
        tourType === 'video'
          ? 'Video tour booked! An invite link has been generated.'
          : 'Site visit scheduled! The assigned agent has been notified.'
      );
    } catch (err) {
      setLoading(false);
      toast.error(err?.response?.data?.message || err?.message || 'Failed to schedule tour. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-tour-modal-title"
        className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-card text-card-foreground border border-border shadow-card transition-all"
      >
        {/* Header */}
        <div className="relative bg-primary px-6 py-5 text-primary-foreground">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute end-4 top-4 rounded-xl bg-white/15 p-1.5 text-primary-foreground hover:bg-white/25 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FiX className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 text-primary-foreground/80 text-xs font-semibold uppercase tracking-wider">
            <span>Fast Booking</span>
          </div>
          <h3 id="schedule-tour-modal-title" className="mt-1 text-xl font-bold">Schedule a Property Showing</h3>
          <p className="text-xs text-primary-foreground/85 truncate mt-0.5">
            {property?.title || 'Selected Residence'}
          </p>
        </div>

        {confirmed ? (
          /* Confirmation State */
          <div className="p-6 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-soft text-success">
              <FiCheckCircle className="h-10 w-10" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-foreground">Showing Confirmed!</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Ref: <span className="font-mono font-semibold text-foreground">{bookingDetails?.reference}</span>
              </p>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4 text-start text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Showing Type:</span>
                <span className="font-medium text-foreground">{bookingDetails?.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date:</span>
                <span className="font-medium text-foreground">{bookingDetails?.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Slot:</span>
                <span className="font-medium text-foreground">{bookingDetails?.slot}</span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              A gate-pass QR token and WhatsApp confirmation have been dispatched to your registered contact.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-soft-md hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Done
            </button>
          </div>
        ) : (
          /* Form State */
          <form onSubmit={handleSchedule} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Tour Type Selector */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                Tour Format
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTourType('in_person')}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    tourType === 'in_person'
                      ? 'border-primary bg-primary/10 text-primary font-semibold shadow-soft-xs'
                      : 'border-border bg-background hover:bg-muted text-foreground'
                  }`}
                >
                  <FiMapPin className="h-4 w-4" />
                  <span>In-Person Visit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTourType('video')}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    tourType === 'video'
                      ? 'border-primary bg-primary/10 text-primary font-semibold shadow-soft-xs'
                      : 'border-border bg-background hover:bg-muted text-foreground'
                  }`}
                >
                  <FiVideo className="h-4 w-4" />
                  <span>Live Video Tour</span>
                </button>
              </div>
            </div>

            {/* Date Picker */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                Select Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            {/* Time Slot Radio Grid */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                Preferred Time Slot
              </label>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      selectedSlot === slot
                        ? 'border-primary bg-primary text-primary-foreground shadow-soft-xs'
                        : 'border-border bg-background text-foreground hover:bg-muted'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* In-Person Extras */}
            {tourType === 'in_person' && (
              <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="pickup-check" className="text-xs font-medium text-foreground cursor-pointer">
                    Complimentary Pickup & Drop Needed?
                  </label>
                  <input
                    id="pickup-check"
                    type="checkbox"
                    checked={pickupRequired}
                    onChange={(e) => setPickupRequired(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                {pickupRequired && (
                  <input
                    type="text"
                    placeholder="Enter pickup address / landmark"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    required={pickupRequired}
                    className="w-full rounded-xl border border-input bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Number of Attendees:</span>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setAttendees(num)}
                        className={`h-7 w-7 rounded-xl border text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          attendees === num
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground hover:bg-muted'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-soft-md hover:bg-primary/90 disabled:opacity-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {loading ? 'Confirming Showing...' : 'Request Tour Reservation'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
