'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, MapPin, CheckCircle2, XCircle } from 'lucide-react';

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      // 1. Check if user is logged in
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push('/login');
        return;
      }

      // 2. Fetch their bookings
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          status,
          created_at,
          trips (
            origin_city,
            destination_city,
            departure_time,
            price_per_seat,
            origin_station
          )
        `)
        .eq('passenger_id', session.user.id)
        .order('created_at', { ascending: false });

      if (data) setBookings(data);
      setLoading(false);
    }

    fetchBookings();
  }, [router]);

  if (loading) {
    return <div className="min-h-screen bg-[#f8f9fa] p-10 flex justify-center items-center font-sans text-gray-500">Loading your bookings...</div>;
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] p-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Bookings</h1>
        
        {bookings.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 text-center">
            <p className="text-gray-500 mb-4">You haven't booked any trips yet.</p>
            <Link href="/" className="bg-[#0a3622] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#144a31] transition inline-block">
              Find a ride
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const trip = booking.trips;
              if (!trip) return null;

              return (
                <div key={booking.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="bg-[#f8f9fa] p-4 rounded-xl text-center border border-gray-100">
                      <p className="text-xs text-gray-500 font-bold uppercase">
                        {new Date(trip.departure_time).toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-xl font-bold text-[#0a3622]">
                        {new Date(trip.departure_time).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900 mb-1">
                        {trip.origin_city} → {trip.destination_city}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><MapPin size={14} /> {trip.origin_station || 'Station'}</span>
                        <span className="flex items-center gap-1"><Clock size={14} /> R{trip.price_per_seat}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {booking.status === 'pending' && (
                      <span className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                        <Clock size={16} /> Pending
                      </span>
                    )}
                    {booking.status === 'confirmed' && (
                      <span className="bg-green-100 text-green-700 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                        <CheckCircle2 size={16} /> Confirmed
                      </span>
                    )}
                    {booking.status === 'cancelled' && (
                      <span className="bg-red-100 text-red-700 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                        <XCircle size={16} /> Cancelled
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}