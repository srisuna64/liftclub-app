'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Home as HomeIcon, Search, CalendarDays, MessageSquare, Settings, Compass, Star, Map, Bell, User as UserIcon, LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import DriverDashboard from './DriverDashboard';

export default function DashboardLayout({ 
  passengerView 
}: { 
  passengerView: React.ReactNode 
}) {
  const [role, setRole] = useState<'passenger' | 'driver'>('passenger');
  const [profile, setProfile] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Close mobile menu when navigating
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }

      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (data) setProfile(data);
    }
    checkUser();
  }, [router]);

  return (
    <div className="flex min-h-screen bg-[#f8f9fa] font-sans">
      
      {/* MOBILE HEADER (Hamburger Menu) */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-lime-400 p-1.5 rounded-md">
            <Compass size={20} className="text-[#0a3622]" />
          </div>
          <h1 className="text-xl font-bold text-[#0a3622]">LiftClub</h1>
        </div>
        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-gray-600">
          <Menu size={24} />
        </button>
      </div>

      {/* MOBILE SIDEBAR OVERLAY */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#0a3622] text-white p-6 flex flex-col border-r border-[#144a31] h-screen overflow-y-auto transition-transform duration-300
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Mobile Close Button */}
        <div className="md:hidden flex justify-end mb-4">
          <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="hidden md:flex items-center gap-2 mb-8">
          <div className="bg-lime-400 p-1.5 rounded-md flex items-center justify-center">
            <Compass size={20} className="text-[#0a3622]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">LiftClub</h1>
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
          <p className="text-xs font-bold text-gray-400 mb-2 px-4 uppercase tracking-wider">Workspace</p>
          
          <Link href="/" className="flex items-center gap-3 bg-[#144a31] text-lime-400 px-4 py-3 rounded-lg font-medium">
            <HomeIcon size={18} /> Overview
          </Link>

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

          {role === 'driver' && (
            <Link href="/my-trips" className="flex items-center gap-3 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
              <Map size={18} /> My Trips
            </Link>
          )}

          <Link href="/messages" className="flex items-center justify-between text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
            <div className="flex items-center gap-3">
              <MessageSquare size={18} /> Messages
            </div>
            <span className="bg-lime-400 text-[#0a3622] text-xs font-bold px-2 py-0.5 rounded-full">2</span>
          </Link>
          
          <Link href="/profile" className="flex items-center gap-3 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
            <UserIcon size={18} /> Profile
          </Link>

          <Link href="/settings" className="flex items-center gap-3 text-gray-300 hover:text-white px-4 py-3 rounded-lg transition">
            <Settings size={18} /> Settings
          </Link>
        </nav>

        {/* SAFETY BANNER */}
        <div className="mt-4 bg-[#144a31] p-4 rounded-xl border border-[#1c5c3f] mb-4">
          <div className="bg-lime-400 w-8 h-8 rounded-full flex items-center justify-center mb-3">
             <Star size={16} className="text-[#0a3622]" />
          </div>
          <h3 className="font-bold text-sm mb-1">Travel with confidence</h3>
          <p className="text-xs text-gray-400 mb-3">Every member is ID-verified.</p>
          <a href="#" className="text-lime-400 text-xs font-bold flex items-center gap-1 hover:underline">
            Safety centre →
          </a>
        </div>

        {/* LOGOUT BUTTON */}
        <button 
          onClick={async () => {
            await supabase.auth.signOut();
            router.push('/login');
          }}
          className="w-full bg-[#144a31] hover:bg-[#1c5c3f] text-gray-300 hover:text-white font-bold transition flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-[#1c5c3f]"
        >
          <LogOut size={16} /> Log out
        </button>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#f8f9fa] w-full md:w-auto pt-16 md:pt-0">
        
        {/* HEADER FOR DESKTOP ONLY */}
        <header className="hidden md:flex px-10 py-8 items-center justify-between">
          <div className="flex items-center gap-4">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#0a3622] text-white flex items-center justify-center shadow-sm">
                 <UserIcon size={24} />
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                {role === 'passenger' ? 'Passenger Workspace' : 'Driver Workspace'}
              </p>
              <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                Hello, {profile?.full_name?.split(' ')[0] || 'there'}
              </h2>
            </div>
          </div>
          
          <button className="p-3 text-gray-400 hover:text-gray-900 bg-white rounded-full border border-gray-200 shadow-sm">
            <Bell size={20} />
          </button>
        </header>

        {/* PAGE CONTENT */}
        <div className="px-4 py-6 md:px-10 md:pb-10 flex-1">
          {/* Mobile Header inside content to show greeting */}
          <div className="md:hidden flex items-center justify-between mb-6">
             <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Passenger Workspace</p>
                <h2 className="text-2xl font-bold text-gray-900 leading-tight">Hello, {profile?.full_name?.split(' ')[0] || 'there'}</h2>
             </div>
             {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#0a3622] text-white flex items-center justify-center shadow-sm">
                   <UserIcon size={20} />
                </div>
              )}
          </div>

          {role === 'passenger' ? passengerView : <DriverDashboard />}
        </div>
      </main>
      
    </div>
  );
}