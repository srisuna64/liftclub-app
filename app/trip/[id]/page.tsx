import { Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReserveButton from '@/components/ReserveButton';

// 1. The child component awaits the params AND fetches the data
async function TripDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const { data: trip } = await supabase.from('trips').select('*').eq('id', id).single();

  if (!trip) {
    notFound();
  }

  return (
    <div className="max-w-2xl w-full bg-white rounded-3xl p-8 shadow-sm border border-gray-200">
      <Link href="/" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 block">
        ← Back to dashboard
      </Link>

      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        {trip.origin_city} → {trip.destination_city}
      </h1>
      <p className="text-gray-500 mb-8">
        {trip.origin_station} to {trip.destination_station}
      </p>

      <div className="space-y-4 mb-8 bg-gray-50 p-6 rounded-2xl">
        <p><strong>Departure:</strong> {new Date(trip.departure_time).toLocaleString()}</p>
        <p><strong>Price:</strong> R{trip.price_per_seat} per seat</p>
        <p><strong>Seats available:</strong> {trip.seats_available}</p>
      </div>

      {/* THIS IS THE CLIENT COMPONENT THAT MAKES THE BUTTON WORK */}
      <ReserveButton tripId={trip.id} currentSeats={trip.seats_available} />/
    </div>
  );
}

// 2. The main page wraps everything in Suspense to prevent caching errors
export default function TripPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen bg-[#f8f9fa] p-10 flex items-center justify-center font-sans">
      <Suspense fallback={<div className="text-gray-500">Loading trip details...</div>}>
        <TripDetails params={params} />
      </Suspense>
    </div>
  );
}