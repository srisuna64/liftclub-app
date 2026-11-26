'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, Users, Clock } from 'lucide-react';

export default function MyTripsPage() {
  const router = useRouter();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTrips() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }

      const { data } = await supabase
        .from('trips')
        .select('*')
        .eq('driver_id', session.user.id)
        .order('departure_time', { ascending: true });

      if (data) setTrips(data);
      setLoading(false);
    }
    fetchTrips();
  }, [router]);

  if (loading) return <div className="min-h-screen bg-[#f8f9fa] p-10 flex justify-center items-center font-sans text-gray-500">Loading trips...</div>;

  return (
    <div className="min-h-screen bg-[#f8f9fa] p-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Published Trips</h1>
          <Link href="/publish-trip" className="bg-[#0a3622] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#144a31] transition inline-block">
            + Publish a trip
          </Link>
        </div>

        {trips.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 text-center">
            <p className="text-gray-500 mb-4">You haven't published any trips yet.</p>
            <Link href="/publish-trip" className="bg-[#0a3622] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#144a31] transition inline-block">
              Publish your first trip
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {trips.map((trip) => (
              <div key={trip.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex items-center justify-between">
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
                      <span className="flex items-center gap-1"><Users size={14} /> {trip.seats_available} / {trip.total_seats} Seats Available</span>
                      <span className="flex items-center gap-1"><MapPin size={14} /> {trip.origin_station}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-[#0a3622]">R{trip.price_per_seat}</p>
                  <p className="text-xs text-gray-500">per seat</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}