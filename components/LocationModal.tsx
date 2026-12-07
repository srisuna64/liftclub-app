'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Search } from 'lucide-react';

export default function LocationModal({ 
  isOpen, 
  onClose, 
  onSelect,
  title
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSelect: (location: string) => void;
  title: string;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerInstance = useRef<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen || !mapRef.current) return;

    const initMap = async () => {
      // 1. Load Leaflet CSS
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // 2. Load Leaflet JS
      if (!(window as any).L) {
        await new Promise<void>((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.async = true;
          script.onload = () => resolve();
          document.head.appendChild(script);
        });
      }

      const L = (window as any).L;
      
      // 3. Cleanup previous map if it exists
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }

      // 4. Initialize Map
      const map = L.map(mapRef.current).setView([-26.2041, 28.0473], 12);
      mapInstance.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      // 5. Add Marker
      const marker = L.marker([-26.2041, 28.0473], { draggable: true }).addTo(map);
      markerInstance.current = marker;

      // 6. Handle Map Clicks
      map.on('click', async (e: any) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        
        // Reverse Geocode to get the city name
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const data = await res.json();
        if (data && data.display_name) {
          setSearchQuery(data.display_name);
        }
      });

      setLoading(false);
    };

    initMap();

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Select {title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition">
            <X size={24} />
          </button>
        </div>

        {/* Search Bar inside Modal */}
        <div className="p-4 bg-white z-10 relative border-b border-gray-100">
          <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl border border-gray-200">
            <Search size={20} className="text-gray-400" />
            <input 
              type="text" 
              placeholder="Click on the map to select a location"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none w-full text-gray-800 font-medium"
            />
          </div>
        </div>

        {/* Map Container */}
        <div className="relative flex-1 min-h-[400px]">
          {loading && (
             <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-20 font-bold text-gray-500">
               Loading Map...
             </div>
          )}
          <div 
            ref={mapRef} 
            style={{ height: '400px', width: '100%' }} 
            className="bg-gray-100 z-0"
          />
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex justify-end gap-4">
          <button onClick={onClose} className="px-6 py-3 font-bold text-gray-500 hover:text-gray-900">
            Cancel
          </button>
          <button 
            onClick={() => {
              // We take the first part of the address (e.g., "Johannesburg")
              const cleanLocation = searchQuery.split(',')[0] || 'Johannesburg';
              onSelect(cleanLocation);
              onClose();
            }} 
            className="px-8 py-3 bg-[#0a3622] text-white font-bold rounded-xl hover:bg-[#144a31] transition"
          >
            Confirm Location
          </button>
        </div>

      </div>
    </div>
  );
}