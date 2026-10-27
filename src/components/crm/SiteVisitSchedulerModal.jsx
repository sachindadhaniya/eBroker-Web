import React, { useState } from 'react';
import { 
  Calendar, Clock, Car, Users, CheckCircle2, 
  MapPin, X, AlertCircle, Sparkles, MessageSquare 
} from 'lucide-react';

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
  const propertyLocation = property?.city || lead?.location || 'Ahmedabad, Gujarat';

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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 overflow-hidden relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {bookingConfirmed ? (
          /* Confirmation Success Screen */
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-extrabold text-gray-900 mb-2">
              Site Visit Confirmed!
            </h4>
            <p className="text-xs text-gray-600 max-w-sm mx-auto mb-6">
              Your appointment for <span className="font-bold text-gray-800">{propertyTitle}</span> has been locked for <span className="font-bold text-blue-600">{selectedDate} ({selectedSlot})</span>.
            </p>

            <div className="bg-gray-50 rounded-2xl p-4 text-left border border-gray-100 mb-6 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Visitors:</span>
                <span className="font-bold text-gray-800">{attendeesCount} Person(s)</span>
              </div>
              {pickupRequired && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Cab Pickup:</span>
                  <span className="font-bold text-emerald-700">Complimentary Cab Arranged</span>
                </div>
              )}
              <div className="flex items-center gap-2 pt-2 border-t border-gray-200 text-emerald-800">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>Confirmation details and property pass sent via WhatsApp!</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20"
            >
              Done
            </button>
          </div>
        ) : (
          /* Booking Form */
          <form onSubmit={handleBookingSubmit}>
            <div className="mb-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Free Builder Guided Tour
              </span>
              <h3 className="text-lg font-bold text-gray-900">Schedule Physical Site Visit</h3>
              <p className="text-xs text-gray-500">
                {propertyTitle} • {propertyLocation}
              </p>
            </div>

            <div className="space-y-4">
              {/* Date Selection */}
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" /> Select Visit Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-gray-200 focus:outline-blue-500 bg-gray-50/50"
                  required
                />
              </div>

              {/* Time Slot Radio Selection */}
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-600" /> Choose Preferred Time Slot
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
                            ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-xs ring-1 ring-blue-500'
                            : 'border-gray-200 bg-gray-50/50 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <div className="font-bold">{slot.label}</div>
                        <div className="text-[10px] text-gray-500 truncate">{slot.period}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Number of Attendees */}
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-200">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-600" />
                  <div>
                    <span className="text-xs font-bold text-gray-800 block">Number of Visitors</span>
                    <span className="text-[10px] text-gray-500">Including family members</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAttendeesCount(prev => Math.max(1, prev - 1))}
                    className="w-7 h-7 rounded-lg bg-white border border-gray-300 font-bold text-gray-700 hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold font-mono px-1">{attendeesCount}</span>
                  <button
                    type="button"
                    onClick={() => setAttendeesCount(prev => Math.min(8, prev + 1))}
                    className="w-7 h-7 rounded-lg bg-white border border-gray-300 font-bold text-gray-700 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Complimentary Cab Pickup Toggle */}
              <div className="bg-gradient-to-r from-emerald-50/60 to-teal-50/60 p-3 rounded-xl border border-emerald-200/80">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="text-xs font-bold text-emerald-950 block">Complimentary AC Cab Pickup</span>
                      <span className="text-[10px] text-emerald-700">Free door-to-site cab service</span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={pickupRequired}
                    onChange={(e) => setPickupRequired(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                </div>

                {pickupRequired && (
                  <div className="mt-2 pt-2 border-t border-emerald-100">
                    <label className="text-[10px] font-bold text-emerald-900 block mb-1">
                      Your Pickup Location / Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Near Iscon Cross Roads, Satellite"
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-emerald-300 bg-white focus:outline-emerald-500"
                      required={pickupRequired}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Submit Action */}
            <div className="mt-6 pt-4 border-t border-gray-100">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 transition disabled:opacity-50"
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
