'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Home as HomeIcon, Search, CalendarDays, MessageSquare, Settings, Compass, Star, Map } from 'lucide-react';
import Link from 'next/link';
import DriverDashboard from './DriverDashboard';

export default function DashboardLayout({ 
  passengerView 
}: { 
  passengerView: React.ReactNode 
}) {
  const [role, setRole] = useState<'passenger' | 'driver'>('passenger');
  const router = useRouter();

  // Check if user is logged in
  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      }
    }
    checkUser();
  }, [router]);

  return (
    <div className="flex min-h-screen bg-[#f8f9fa] font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0a3622] text-white p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-lime-400 p-1.5 rounded-md flex items-center justify-center">
            <Compass size={20} className="text-[#0a3622]" />
          </div>
          <h1 className="text-2xl font-bold">LiftClub</h1>
        </div>
        
        {/* TOGGLE */}
        <div className="flex bg-[#144a31] p-1 rounded-lg mb-8 text-sm">
          <button 
            onClick={() => setRole('passenger')}
            className={`flex-1 py-2 rounded-md font-bold transition ${role === 'passenger' ? 'bg-white text-[#0a3622] shadow-sm' : 'text-gray-300 hover:text-white'}`}
          >
            Passenger
          </button>
          <button 
            onClick={() => setRole('driver')}
            className={`flex-1 py-2 rounded-md font-bold transition ${role === 'driver' ? 'bg-white text-[#0a3622] shadow-sm' : 'text-gray-300 hover:text-white'}`}
          >
            Driver
          </button>
        </div>

        {/* NAV LINKS */}
        <nav className="space-y-1 flex-1">
          {/* Overview is always visible */}
          <Link href="/" className="flex items-center gap-3 bg-[#144a31] text-lime-400 px-4 py-3 rounded-lg font-medium">
            <HomeIcon size={18} /> Overview
          </Link>

          {/* PASSENGER ONLY LINKS */}
          {role === 'passenger' && (
            <>
              <Link href="/" className="flex items-center gap-3 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
                <Search size={18} /> Find a ride
              </Link>
              <Link href="/my-bookings" className="flex items-center gap-3 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
                <CalendarDays size={18} /> My bookings
              </Link>
            </>
          )}

          {/* DRIVER ONLY LINKS */}
          {role === 'driver' && (
            <Link href="/my-trips" className="flex items-center gap-3 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
              <Map size={18} /> My Trips
            </Link>
          )}

          {/* ALWAYS VISIBLE LINKS */}
          <Link href="/messages" className="flex items-center gap-3 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
            <MessageSquare size={18} /> Messages
          </Link>
          <Link href="/profile" className="flex items-center gap-3 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
            <Settings size={18} /> Profile / Settings
          </Link>
        </nav>

        {/* LOGOUT BUTTON */}
        <button 
          onClick={async () => {
            await supabase.auth.signOut();
            router.push('/login');
          }}
          className="mt-4 text-gray-400 hover:text-white text-sm font-bold transition text-left px-4 py-2 hover:bg-[#144a31] rounded-lg"
        >
          Log out
        </button>

        {/* SAFETY BANNER */}
        <div className="mt-4 bg-[#144a31] p-4 rounded-xl border border-[#1c5c3f]">
          <div className="bg-lime-400 w-8 h-8 rounded-full flex items-center justify-center mb-3">
             <Star size={16} className="text-[#0a3622]" />
          </div>
          <h3 className="font-bold text-sm mb-1">Travel with confidence</h3>
          <p className="text-xs text-gray-400 mb-3">Every member is ID-verified.</p>
          <a href="#" className="text-lime-400 text-xs font-bold flex items-center gap-1 hover:underline">
            Safety centre →
          </a>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-10">
        {role === 'passenger' ? passengerView : <DriverDashboard />}
      </main>
      
    </div>
  );
}