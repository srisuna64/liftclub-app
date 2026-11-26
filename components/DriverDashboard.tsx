'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Users, MapPin, Check, X, Clock } from 'lucide-react';

export default function DriverDashboard() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [totalPassengers, setTotalPassengers] = useState(0);

  useEffect(() => {
    async function fetchDriverData() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Fetch trips created by this driver, and include the bookings for each trip
      const { data, error } = await supabase
        .from('trips')
        .select(`
          *,
          bookings (
            id,
            status,
            profiles (
              full_name
            )
          )
        `)
        .eq('driver_id', session.user.id)
        .order('departure_time', { ascending: true });

      if (data) {
        setTrips(data);
        
        // Calculate stats
        let earnings = 0;
        let passengers = 0;
        
        data.forEach(trip => {
          const confirmedBookings = trip.bookings.filter((b: any) => b.status === 'confirmed' || b.status === 'pending');
          passengers += confirmedBookings.length;
          earnings += (confirmedBookings.length * trip.price_per_seat);
        });

        setTotalEarnings(earnings);
        setTotalPassengers(passengers);
      }
      setLoading(false);
    }

    fetchDriverData();
  }, []);

  async function handleBookingAction(bookingId: string, newStatus: string) {
    // Update the booking status in the database
    await supabase.from('bookings').update({ status: newStatus }).eq('id', bookingId);
    
    // Refresh the page data to show the change
    window.location.reload();
  }

  if (loading) return <div className="text-gray-500">Loading driver data...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Driver Dashboard</h2>
        <Link href="/publish-trip" className="bg-[#0a3622] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#144a31] transition flex items-center gap-2 inline-block">
          + Publish a trip
        </Link>
      </div>

      {/* Real Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-gray-500 text-sm font-medium mb-1">Potential Earnings</p>
          <p className="text-3xl font-bold text-[#0a3622]">R{totalEarnings}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-gray-500 text-sm font-medium mb-1">Total Passengers</p>
          <p className="text-3xl font-bold text-[#0a3622]">{totalPassengers}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-gray-500 text-sm font-medium mb-1">Total Trips Published</p>
          <p className="text-3xl font-bold text-[#0a3622]">{trips.length}</p>
        </div>
      </div>

      {/* Schedule & Requests */}
      <h3 className="text-xl font-bold text-gray-900 mb-4">Your Upcoming Trips</h3>
      
      {trips.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center">
          <p className="text-gray-500 mb-4">You haven't published any trips yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {trips.map((trip) => {
            const pendingBookings = trip.bookings.filter((b: any) => b.status === 'pending');
            const confirmedBookings = trip.bookings.filter((b: any) => b.status === 'confirmed');

            return (
              <div key={trip.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                
                {/* Trip Header */}
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                  <div className="flex items-center gap-6">
                    <div className="bg-white p-4 rounded-xl text-center border border-gray-200 shadow-sm">
                      <p className="text-xs text-gray-500 font-bold uppercase">
                        {new Date(trip.departure_time).toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-xl font-bold text-[#0a3622]">
                        {new Date(trip.departure_time).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900 mb-1">{trip.origin_city} → {trip.destination_city}</h4>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Users size={14} /> {confirmedBookings.length} Confirmed / {trip.total_seats} Seats</span>
                        <span className="flex items-center gap-1"><MapPin size={14} /> {trip.origin_station}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-[#0a3622]">R{trip.price_per_seat}</p>
                    <p className="text-xs text-gray-500">per seat</p>
                  </div>
                </div>

                {/* Booking Requests */}
                <div className="p-6">
                  <h5 className="font-bold text-sm text-gray-700 mb-3 uppercase tracking-wide">Passenger Requests</h5>
                  
                  {pendingBookings.length === 0 && confirmedBookings.length === 0 ? (
                    <p className="text-gray-500 text-sm">No bookings yet.</p>
                  ) : (
                    <div className="space-y-3">
                      
                      {/* Pending Requests */}
                      {pendingBookings.map((booking: any) => (
                        <div key={booking.id} className="flex items-center justify-between bg-yellow-50 border border-yellow-200 p-4 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-yellow-200 text-yellow-800 rounded-full flex items-center justify-center font-bold">
                              {booking.profiles?.full_name?.charAt(0) || 'P'}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">{booking.profiles?.full_name || 'Passenger'}</p>
                              <p className="text-xs text-yellow-700 font-medium flex items-center gap-1"><Clock size={12}/> Pending approval</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleBookingAction(booking.id, 'cancelled')} className="bg-white text-red-600 p-2 rounded-lg border border-gray-200 hover:bg-red-50 transition">
                              <X size={18} />
                            </button>
                            <button onClick={() => handleBookingAction(booking.id, 'confirmed')} className="bg-[#0a3622] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#144a31] transition flex items-center gap-1">
                              <Check size={16} /> Accept
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Confirmed Passengers */}
                      {confirmedBookings.map((booking: any) => (
                        <div key={booking.id} className="flex items-center justify-between bg-green-50 border border-green-200 p-4 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-200 text-green-800 rounded-full flex items-center justify-center font-bold">
                              {booking.profiles?.full_name?.charAt(0) || 'P'}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">{booking.profiles?.full_name || 'Passenger'}</p>
                              <p className="text-xs text-green-700 font-medium">Confirmed seat</p>
                            </div>
                          </div>
                          <button onClick={() => handleBookingAction(booking.id, 'cancelled')} className="text-sm text-gray-500 font-bold hover:text-red-500 transition">
                            Cancel
                          </button>
                        </div>
                      ))}

                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}