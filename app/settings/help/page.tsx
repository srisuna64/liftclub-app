import Link from 'next/link';
import { ArrowLeft, MessageCircle, AlertTriangle, PhoneCall } from 'lucide-react';

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] p-6 md:p-10 flex justify-center font-sans">
      <div className="max-w-3xl w-full">
        <Link href="/settings" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to settings
        </Link>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Help & Support</h1>

        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
            <div className="space-y-4 mt-4">
              <details className="cursor-pointer group">
                <summary className="font-bold text-gray-700 group-open:text-[#0a3622]">How do I book a ride?</summary>
                <p className="text-gray-500 mt-2 text-sm">Search for your route on the dashboard, view a ride, and click "Reserve Seat".</p>
              </details>
              <details className="cursor-pointer group">
                <summary className="font-bold text-gray-700 group-open:text-[#0a3622]">What happens if the driver cancels?</summary>
                <p className="text-gray-500 mt-2 text-sm">You will be notified instantly, and your seat will be refunded to your original payment method.</p>
              </details>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Contact Support</h2>
              <p className="text-gray-500 text-sm">Available 24/7 for urgent issues.</p>
            </div>
            <button className="bg-[#0a3622] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#144a31] transition flex items-center gap-2">
              <MessageCircle size={18} /> Chat
            </button>
          </div>

          <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-red-800 flex items-center gap-2"><AlertTriangle size={18}/> Emergency Safety</h2>
              <p className="text-red-600 text-sm">If you feel unsafe during a trip, contact authorities immediately.</p>
            </div>
            <button className="bg-red-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-red-700 transition flex items-center gap-2">
              <PhoneCall size={18} /> 10111
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}