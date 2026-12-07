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
  
  // Modal states
  const [isFromModalOpen, setIsFromModalOpen] = useState(false);
  const [isToModalOpen, setIsToModalOpen] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, []);

  function handleSearch() {
    const params = new URLSearchParams({ from, to, date });
    router.push(`/?${params.toString()}`);
  }

  return (
    <>
      <div className="flex gap-3 bg-white p-2 rounded-xl relative">
        <div className="flex-1 flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
          <MapPin size={18} className="text-gray-400" />
          <input
            type="text"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder="Leaving from..."
            className="bg-transparent outline-none w-full text-gray-800 font-medium"
          />
          <button onClick={() => setIsFromModalOpen(true)} className="text-[#0a3622] hover:text-lime-500">
            <Map size={20} />
          </button>
        </div>
        <div className="flex-1 flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
          <MapPin size={18} className="text-gray-400" />
          <input
            type="text"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Going to..."
            className="bg-transparent outline-none w-full text-gray-800 font-medium"
          />
          <button onClick={() => setIsToModalOpen(true)} className="text-[#0a3622] hover:text-lime-500">
            <Map size={20} />
          </button>
        </div>
        <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
          <Calendar size={18} className="text-gray-400" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-transparent outline-none text-gray-800 font-medium"
          />
        </div>
        <button
          onClick={handleSearch}
          className="bg-lime-400 text-[#0a3622] font-bold px-8 py-3 rounded-lg hover:bg-lime-300 transition"
        >
          Find rides
        </button>
      </div>

      {/* MODALS */}
      <LocationModal 
        isOpen={isFromModalOpen} 
        onClose={() => setIsFromModalOpen(false)} 
        onSelect={setFrom} 
        title="Pickup Location" 
      />
      <LocationModal 
        isOpen={isToModalOpen} 
        onClose={() => setIsToModalOpen(false)} 
        onSelect={setTo} 
        title="Drop-off Location" 
      />
    </>
  );
}