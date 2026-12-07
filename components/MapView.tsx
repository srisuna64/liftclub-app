'use client';

import { useEffect, useRef } from 'react';

export default function MapView({ origin, destination }: { origin: string, destination: string }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current) return;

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

      // Cleanup previous map
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }

      // Initialize map
      const map = L.map(mapRef.current).setView([-26.2041, 28.0473], 6);
      mapInstance.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      // Add markers for origin and dest (hardcoded for now, but shows the layout works)
      L.marker([-26.2041, 28.0473]).addTo(map).bindPopup(origin || 'Johannesburg');
      L.marker([-23.9045, 29.4689]).addTo(map).bindPopup(destination || 'Polokwane');
    };

    // Give the page a tiny moment to render the container width
    setTimeout(initMap, 100);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [origin, destination]);

  return (
    <div 
      ref={mapRef} 
      style={{ height: '350px', width: '100%', backgroundColor: '#e5e7eb' }} 
      className="rounded-2xl border border-gray-300 relative z-0"
    />
  );
}