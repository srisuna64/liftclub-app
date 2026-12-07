import GoogleMapTest from '@/components/MapView';

export default function TestMapPage() {
  return (
    <div className="p-10 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Map Testing</h1>
      <p className="mb-8">If you see a map below, Google Maps works on your network!</p>
      
      <GoogleMapTest />
    </div>
  );
}