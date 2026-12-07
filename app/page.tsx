import { Suspense } from 'react';
import { supabase } from '../lib/supabase';
import SearchBar from '@/components/SearchBar';
import Link from 'next/link';
import { Star, CalendarDays, Map, User as UserIcon, Bell } from 'lucide-react';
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
  if (!trips || trips.length === 0) return <p className="text-gray-500">No trips found matching your search.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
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
            <span className="text-xs text-gray-500">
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
        <a href="#" className="text-[#0a3622] font-bold text-sm hover:underline">View all rides →</a>
      </div>
      <TripsList from={from} to={to} />
    </>
  );
}

async function PassengerView({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; date?: string }> }) {
  // Fetch profile for the header
  const { data: { session } } = await supabase.auth.getSession();
  let profile = null;
  if (session) {
    const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
    profile = data;
  }

  return (
    <div className="max-w-6xl mx-auto">
      
      {/* HEADER */}
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-[#0a3622] text-white flex items-center justify-center shadow-sm">
               <UserIcon size={24} />
            </div>
          )}
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Passenger Workspace</p>
            <h2 className="text-3xl font-bold text-gray-900 leading-tight">
              Good morning, {profile?.full_name?.split(' ')[0] || 'there'}
            </h2>
          </div>
        </div>
        
        <button className="p-3 text-gray-400 hover:text-gray-900 bg-white rounded-full border border-gray-200 shadow-sm">
          <Bell size={20} />
        </button>
      </header>

      {/* SEARCH SECTION */}
      <div className="bg-[#0a3622] rounded-3xl p-10 mb-8 relative overflow-hidden shadow-lg">
        <span className="bg-lime-400 text-[#0a3622] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
          Plan your next lift
        </span>
        <h3 className="text-white text-4xl font-bold mt-4 mb-2">Where are you headed?</h3>
        <p className="text-gray-300 mb-8 text-sm">Verified long-distance rides across South Africa.</p>
        
        <SearchBar />
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-[#f8f9fa] p-4 rounded-xl text-[#0a3622]">
             <CalendarDays size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-medium mb-1">Upcoming rides</p>
            <p className="text-2xl font-bold text-[#0a3622]">1</p>
            <p className="text-xs text-gray-400">Next: 28 June</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-[#f8f9fa] p-4 rounded-xl text-[#0a3622]">
             <Map size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-medium mb-1">Trips completed</p>
            <p className="text-2xl font-bold text-[#0a3622]">12</p>
            <p className="text-xs text-gray-400">Across 4 provinces</p>
          </div>
        </div>
      </div>

      <Suspense fallback={<p className="text-gray-500">Loading trips from database...</p>}>
        <SearchResultsSection searchParams={searchParams} />
      </Suspense>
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