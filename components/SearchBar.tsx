'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Calendar, Map } from 'lucide-react';
import LocationModal from './LocationModal';

export default function SearchBar() {
  const router = useRouter();
  const [from, setFrom] = useState('Johannesburg');
  const [to, setTo] = useState('Polokwane');
  const [date, setDate] = useState('');
  
  const [isFromModalOpen, setIsFromModalOpen] = useState(false);
  const [isToModalOpen, setIsToModalOpen] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, []);

  function handleSearch(searchFrom?: string, searchTo?: string) {
    const finalFrom = searchFrom || from;
    const finalTo = searchTo || to;
    
    setFrom(finalFrom);
    setTo(finalTo);

    const params = new URLSearchParams({ from: finalFrom, to: finalTo, date });
    router.push(`/?${params.toString()}`);
  }

  return (
    <>
      {/* Notice the flex-col for mobile and md:flex-row for desktop */}
      <div className="flex flex-col md:flex-row gap-3 bg-white p-2 rounded-xl relative">
        
        <div className="flex-1 flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
          <MapPin size={18} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder="Leaving from..."
            className="bg-transparent outline-none w-full text-gray-800 font-medium text-sm md:text-base"
          />
          <button onClick={() => setIsFromModalOpen(true)} className="text-[#0a3622] hover:text-lime-500 shrink-0">
            <Map size={20} />
          </button>
        </div>
        
        <div className="flex-1 flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
          <MapPin size={18} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Going to..."
            className="bg-transparent outline-none w-full text-gray-800 font-medium text-sm md:text-base"
          />
          <button onClick={() => setIsToModalOpen(true)} className="text-[#0a3622] hover:text-lime-500 shrink-0">
            <Map size={20} />
          </button>
        </div>
        
        <div className="flex-1 flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
          <Calendar size={18} className="text-gray-400 shrink-0" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-transparent outline-none w-full text-gray-800 font-medium text-sm md:text-base"
          />
        </div>
        
        <button
          onClick={() => handleSearch()}
          className="bg-lime-400 text-[#0a3622] font-bold px-8 py-3 rounded-lg hover:bg-lime-300 transition w-full md:w-auto"
        >
          Find rides
        </button>
      </div>

      <LocationModal 
        isOpen={isFromModalOpen} 
        onClose={() => setIsFromModalOpen(false)} 
        onSelect={(location) => handleSearch(location, to)}
        title="Pickup Location" 
      />
      <LocationModal 
        isOpen={isToModalOpen} 
        onClose={() => setIsToModalOpen(false)} 
        onSelect={(location) => handleSearch(from, location)}
        title="Drop-off Location" 
      />
    </>
  );
}