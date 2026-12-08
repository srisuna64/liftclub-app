import Link from 'next/link';
import { ArrowLeft, Plus, CreditCard } from 'lucide-react';

export default function PaymentsPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] p-6 md:p-10 flex justify-center font-sans">
      <div className="max-w-3xl w-full">
        <Link href="/settings" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to settings
        </Link>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Payment Methods</h1>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-200">
            <CreditCard size={32} className="text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No payment methods</h2>
          <p className="text-gray-500 mb-6">Add a card or bank account to make paying for rides faster.</p>
          
          <button className="bg-[#0a3622] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#144a31] transition flex items-center justify-center gap-2 mx-auto">
            <Plus size={18} /> Add Payment Method
          </button>
        </div>
      </div>
    </div>
  );
}