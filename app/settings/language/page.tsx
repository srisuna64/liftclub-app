import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';

export default function LanguagePage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] p-6 md:p-10 flex justify-center font-sans">
      <div className="max-w-3xl w-full">
        <Link href="/settings" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to settings
        </Link>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Language</h1>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
          <button className="w-full text-left p-6 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 transition">
            <div>
              <h3 className="font-bold text-gray-900">English (South Africa)</h3>
              <p className="text-sm text-gray-500">Default language</p>
            </div>
            <Check className="text-[#0a3622]" />
          </button>

          <button className="w-full text-left p-6 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 transition opacity-50 cursor-not-allowed">
            <div>
              <h3 className="font-bold text-gray-900">isiZulu</h3>
              <p className="text-sm text-gray-500">Coming soon</p>
            </div>
          </button>

          <button className="w-full text-left p-6 flex items-center justify-between hover:bg-gray-50 transition opacity-50 cursor-not-allowed">
            <div>
              <h3 className="font-bold text-gray-900">Afrikaans</h3>
              <p className="text-sm text-gray-500">Coming soon</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}