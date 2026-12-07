'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import MapPicker from '@/components/MapPicker';

export default function PublishTrip() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [from, setFrom] = useState('Johannesburg');
  const [to, setTo] = useState('Polokwane');
  const [fromStation, setFromStation] = useState('Park Station');
  const [toStation, setToStation] = useState('Civic Centre');
  const [price, setPrice] = useState('350');
  const [seats, setSeats] = useState('4');
  const [dateTime, setDateTime] = useState('');
  
  // Map coordinates
  const [pickupCoords, setPickupCoords] = useState('');
  const [dropoffCoords, setDropoffCoords] = useState('');

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    // Get the logged-in driver
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      setErrorMsg("You must be logged in to publish a trip.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from('trips').insert([
      {
        driver_id: user.id,
        origin_city: from,
        origin_station: fromStation,
        pickup_coords: pickupCoords,
        destination_city: to,
        destination_station: toStation,
        dropoff_coords: dropoffCoords,
        departure_time: new Date(dateTime).toISOString(),
        price_per_seat: Number(price),
        total_seats: Number(seats),
        seats_available: Number(seats),
        status: 'scheduled'
      }
    ]);

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    alert("Trip Published Successfully!");
    router.push('/');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] p-10 flex justify-center font-sans">
      <div className="max-w-2xl w-full bg-white rounded-3xl p-8 shadow-sm border border-gray-200">
        
        <Link href="/" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">Publish a Trip</h1>
        <p className="text-gray-500 mb-8">Fill in the details below to offer seats to passengers.</p>

        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Leaving From (City)</label>
              <input type="text" value={from} onChange={(e) => setFrom(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Pickup Station</label>
              <input type="text" value={fromStation} onChange={(e) => setFromStation(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Going To (City)</label>
              <input type="text" value={to} onChange={(e) => setTo(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Drop-off Station</label>
              <input type="text" value={toStation} onChange={(e) => setToStation(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Departure Date & Time</label>
            <input type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Price per seat (R)</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Total Seats Available</label>
              <input type="number" value={seats} onChange={(e) => setSeats(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
            </div>
          </div>

          {/* MAP PICKERS */}
          <div className="border-t border-gray-100 pt-4 mt-2">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Pinpoint Exact Locations</h3>
            <p className="text-xs text-gray-500 mb-4">Click on the map to set the exact pickup and drop-off pins.</p>
            
            <div className="mb-6">
              <label className="block text-sm font-bold text-[#0a3622] mb-2">📍 Pickup Location</label>
              <MapPicker onLocationSelect={(lat, lng) => setPickupCoords(`${lat},${lng}`)} />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#0a3622] mb-2">🏁 Drop-off Location</label>
              <MapPicker onLocationSelect={(lat, lng) => setDropoffCoords(`${lat},${lng}`)} />
            </div>
          </div>

          {errorMsg && <p className="text-red-500 font-bold bg-red-50 p-3 rounded-lg">{errorMsg}</p>}

          <button type="submit" disabled={loading} className="w-full bg-[#0a3622] text-white font-bold text-lg py-4 rounded-xl hover:bg-[#144a31] transition mt-6">
            {loading ? 'Publishing...' : 'Publish Trip'}
          </button>
        </form>

      </div>
    </div>
  );
}