'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';

export default function ReserveButton({ tripId, currentSeats }: { tripId: string, currentSeats: number }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  async function handleReserve() {
    if (currentSeats <= 0) {
      setErrorMsg("This trip is fully booked!");
      return;
    }

    setLoading(true);
    setErrorMsg('');

    // 1. Get the currently logged-in user
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setErrorMsg("You must be logged in to book a seat.");
      setLoading(false);
      return;
    }

    // 2. Insert the booking with the user's ID
    const { error: bookingError } = await supabase.from('bookings').insert([
      {
        trip_id: tripId,
        passenger_id: user.id, // <--- WE ADDED THIS
        status: 'pending', 
      }
    ]);

    if (bookingError) {
      setErrorMsg(bookingError.message);
      setLoading(false);
      return;
    }

    // 3. Subtract 1 from seats_available
    const { error: updateError } = await supabase
      .from('trips')
      .update({ seats_available: currentSeats - 1 })
      .eq('id', tripId);

    if (updateError) {
      setErrorMsg("Booking saved, but failed to update seats: " + updateError.message);
      setLoading(false);
      return;
    }

    // 4. Show success
    setSuccess(true);
    setTimeout(() => {
      router.push('/');
      router.refresh(); 
    }, 2500);
  }

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl flex items-center justify-center gap-3 font-bold">
        <CheckCircle2 className="text-green-600" />
        Seat Reserved! Redirecting...
      </div>
    );
  }

  return (
    <div className="w-full">
      <button 
        onClick={handleReserve}
        disabled={loading || currentSeats <= 0}
        className="bg-[#0a3622] text-white w-full px-6 py-4 rounded-xl font-bold text-lg hover:bg-[#144a31] transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Reserving...' : currentSeats <= 0 ? 'Sold Out' : 'Reserve seat'}
      </button>
      
      {errorMsg && (
        <p className="mt-4 text-center font-bold text-red-500">
          Error: {errorMsg}
        </p>
      )}
    </div>
  );
}