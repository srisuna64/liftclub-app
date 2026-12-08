import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] p-6 md:p-10 flex justify-center font-sans">
      <div className="max-w-3xl w-full">
        <Link href="/settings" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to settings
        </Link>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Privacy & Security</h1>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900">Share trip details</h3>
              <p className="text-sm text-gray-500">Send your live route to emergency contacts</p>
            </div>
            <div className="w-12 h-6 bg-[#0a3622] rounded-full relative cursor-pointer">
              <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm"></div>
            </div>
          </div>

          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900">Appear in search</h3>
              <p className="text-sm text-gray-500">Allow drivers to see your profile in searches</p>
            </div>
            <div className="w-12 h-6 bg-[#0a3622] rounded-full relative cursor-pointer">
              <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm"></div>
            </div>
          </div>

          <button className="w-full text-left p-6 hover:bg-gray-50 transition text-red-600 font-bold">
            Blocked Users (0)
          </button>
        </div>
      </div>
    </div>
  );
}