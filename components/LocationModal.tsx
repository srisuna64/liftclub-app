'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Search, LocateFixed } from 'lucide-react';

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
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);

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
      
      // 3. Cleanup previous map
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
        
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const data = await res.json();
        if (data && data.display_name) {
          setSearchQuery(data.display_name);
        }
      });

      // 7. Handle Marker Drag
      marker.on('dragend', async () => {
         const pos = marker.getLatLng();
         const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.lat}&lon=${pos.lng}`);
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

  // Autocomplete Logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length > 2) {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${searchQuery}&countrycodes=za&limit=5`);
          const data = await res.json();
          setSuggestions(data);
          setShowSuggestions(true);
        } catch (error) {
          console.error("Failed to fetch suggestions", error);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 600);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSuggestionClick = (suggestion: any) => {
    setSearchQuery(suggestion.display_name);
    setShowSuggestions(false);
    
    if (mapInstance.current && markerInstance.current) {
      const lat = parseFloat(suggestion.lat);
      const lon = parseFloat(suggestion.lon);
      mapInstance.current.flyTo([lat, lon], 15);
      markerInstance.current.setLatLng([lat, lon]);
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        if (mapInstance.current && markerInstance.current) {
          mapInstance.current.flyTo([latitude, longitude], 14);
          markerInstance.current.setLatLng([latitude, longitude]);
        }

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data && data.display_name) {
            setSearchQuery(data.display_name);
          } else {
            setSearchQuery(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`);
          }
        } catch (error) {
          setSearchQuery(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`);
        }
        
        setLocating(false);
      },
      (error) => {
        alert("Could not get your location. Please allow location access in your browser.");
        setLocating(false);
      }
    );
  };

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

        {/* Search Bar & Location Button */}
        <div className="p-4 bg-white z-20 relative border-b border-gray-100">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl border border-gray-200 focus-within:border-[#0a3622] transition">
                <Search size={20} className="text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Type to search for an address..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => { if (searchQuery.length > 2) setShowSuggestions(true) }}
                  className="bg-transparent outline-none w-full text-gray-800 font-medium"
                />
              </div>

              {/* AUTOCOMPLETE SUGGESTIONS DROPDOWN */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden max-h-60 overflow-y-auto z-50">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 flex items-start gap-3 transition"
                    >
                      <div className="mt-1">
                        <div className="bg-gray-100 p-1.5 rounded-md">
                           <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                        </div>
                      </div>
                      <div>
                        <p className="font-bold text-sm text-gray-900 truncate max-w-[300px] md:max-w-md">
                          {suggestion.display_name.split(',')[0]}
                        </p>
                        <p className="text-xs text-gray-500 truncate max-w-[300px] md:max-w-md">
                          {suggestion.display_name}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <button
              type="button"
              onClick={handleGetCurrentLocation}
              disabled={locating}
              className="bg-[#0a3622] text-white px-4 py-3 rounded-xl flex items-center justify-center gap-2 font-bold hover:bg-[#144a31] transition whitespace-nowrap disabled:opacity-50"
              title="Use my current location"
            >
              <LocateFixed size={20} />
              <span className="hidden md:inline">{locating ? 'Locating...' : 'My Location'}</span>
            </button>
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