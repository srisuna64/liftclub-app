import { Suspense } from 'react';
import { supabase } from '../lib/supabase';
import SearchBar from '@/components/SearchBar';
import Link from 'next/link';
import { Star, CalendarDays, Map, ShieldCheck, MessageSquare } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';

async function TripsList({ from, to }: { from?: string; to?: string }) {
  let query = supabase.from('trips').select(`
    *,
    profiles!driver_id (
      full_name,
      avatar_url,
      vehicle_make,
      vehicle_model
    )
  `).gt('seats_available', 0);

  if (from) query = query.ilike('origin_city', `%${from}%`);
  if (to) query = query.ilike('destination_city', `%${to}%`);

  const { data: trips, error } = await query;

  if (error) return <div className="text-red-500">Error loading data: {error.message}</div>;
  if (!trips || trips.length === 0) return <p className="text-gray-500 p-4 bg-white rounded-xl border border-gray-200">No trips found matching your search.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {trips.map((trip) => (
        <div key={trip.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex gap-4 mb-6">
            <div className="flex flex-col items-center justify-between text-sm text-gray-500 py-1">
              <span className="font-semibold text-black">06:30</span>
              <div className="w-px h-full bg-gray-300 my-1"></div>
              <span className="font-semibold text-black">11:00</span>
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-lg leading-tight">{trip.origin_city}</h3>
                <p className="text-gray-500 text-sm">{trip.origin_station}</p>
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">{trip.destination_city}</h3>
                <p className="text-gray-500 text-sm">{trip.destination_station}</p>
              </div>
            </div>
          </div>
          <hr className="my-4 border-gray-100" />
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {trip.profiles?.avatar_url ? (
                <img src={trip.profiles.avatar_url} alt="Driver" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 bg-[#0a3622] text-white rounded-full flex items-center justify-center font-bold">
                  {trip.profiles?.full_name?.charAt(0) || 'D'}
                </div>
              )}
              <div>
                <p className="font-semibold text-sm">{trip.profiles?.full_name || 'Unknown Driver'}</p>
                <div className="flex items-center text-xs text-gray-500 gap-1">
                  <Star size={12} className="text-yellow-500 fill-yellow-500" />
                  <span>4.9 · Verified</span>
                </div>
              </div>
            </div>
            <span className="text-xs text-gray-500 text-right">
              {trip.profiles?.vehicle_make} {trip.profiles?.vehicle_model}
            </span>
          </div>
          <div className="flex items-end justify-between mt-6">
            <div>
              <p className="text-2xl font-bold">R{trip.price_per_seat}</p>
              <p className="text-xs text-gray-500">per seat</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-lg font-semibold">{trip.seats_available}</p>
                <p className="text-xs text-gray-500 leading-tight">seats<br/>left</p>
              </div>
              <Link href={`/trip/${trip.id}`} className="bg-[#0a3622] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#144a31] transition inline-block">
                View ride →
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

async function SearchResultsSection({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; date?: string }> }) {
  const { from, to } = await searchParams;
  return (
    <>
      <div className="mb-6 flex justify-between items-end">
        <h3 className="text-xl font-bold text-gray-900">
          {from && to ? `Rides from ${from} to ${to}` : 'Popular rides from Gauteng'}
        </h3>
        <a href="#" className="text-[#0a3622] font-bold text-sm hover:underline whitespace-nowrap ml-4">View all rides →</a>
      </div>
      <TripsList from={from} to={to} />
    </>
  );
}

async function PassengerView({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; date?: string }> }) {
  return (
    <div className="max-w-6xl mx-auto">
      
      {/* SEARCH SECTION */}
      <div className="bg-[#0a3622] rounded-3xl p-5 md:p-10 mb-8 relative overflow-hidden shadow-lg">
        <span className="bg-lime-400 text-[#0a3622] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
          Plan your next lift
        </span>
        <h3 className="text-white text-2xl md:text-4xl font-bold mt-4 mb-2">Where are you headed?</h3>
        <p className="text-gray-300 mb-6 md:mb-8 text-sm">Verified long-distance rides across South Africa.</p>
        
        <SearchBar />
      </div>

      {/* 1. SEARCH RESULTS MOVE HERE (Right below the search box) */}
      <div className="mb-12">
        <Suspense fallback={<p className="text-gray-500">Loading trips from database...</p>}>
          <SearchResultsSection searchParams={searchParams} />
        </Suspense>
      </div>

      {/* 2. STATS CARDS MOVE HERE (Below the rides) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-10">
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-[#f8f9fa] p-3 md:p-4 rounded-xl text-[#0a3622]">
             <CalendarDays size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-medium mb-1">Upcoming rides</p>
            <p className="text-2xl font-bold text-[#0a3622]">1</p>
            <p className="text-xs text-gray-400">Next: 28 June</p>
          </div>
        </div>
        <div className="bg-white p-5 md:p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-[#f8f9fa] p-3 md:p-4 rounded-xl text-[#0a3622]">
             <Map size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-medium mb-1">Trips completed</p>
            <p className="text-2xl font-bold text-[#0a3622]">12</p>
            <p className="text-xs text-gray-400">Across 4 provinces</p>
          </div>
        </div>
      </div>

      {/* SCENIC BANNER */}
      <div className="mt-12 relative rounded-3xl overflow-hidden shadow-lg h-64 md:h-80">
        <img 
          src="https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=2000&auto=format&fit=crop" 
          alt="Highway" 
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute inset-0 p-6 md:p-12 flex flex-col justify-center">
          <p className="text-lime-400 font-bold tracking-widest text-[10px] md:text-xs uppercase mb-2 md:mb-3">Travel Together. Go Further.</p>
          <h2 className="text-2xl md:text-5xl font-bold text-white mb-4 md:mb-6 max-w-xl leading-tight">
            Your route, your people,<br /> your way home.
          </h2>
          <div className="flex flex-wrap items-center gap-3 md:gap-6 text-xs md:text-sm text-gray-200">
            <span className="flex items-center gap-1 md:gap-2"><ShieldCheck size={16} className="text-lime-400"/> ID-verified members</span>
            <span className="flex items-center gap-1 md:gap-2"><Star size={16} className="text-lime-400"/> Trusted ratings</span>
            <span className="hidden md:flex items-center gap-2"><MessageSquare size={18} className="text-lime-400"/> In-app support</span>
          </div>
        </div>
      </div>

    </div>
  );
}

export default function Home({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; date?: string }> }) {
  return (
    <DashboardLayout 
      passengerView={
        <Suspense fallback={<div className="p-10">Loading dashboard...</div>}>
          <PassengerView searchParams={searchParams} />
        </Suspense>
      } 
    />
  );
}