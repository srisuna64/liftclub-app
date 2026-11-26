import Link from 'next/link';
import { ArrowLeft, MessageSquare } from 'lucide-react';

export default function MessagesPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] p-10 flex justify-center font-sans">
      <div className="max-w-4xl w-full">
        <Link href="/" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        
        <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-200 text-center flex flex-col items-center">
          <div className="bg-[#f8f9fa] p-6 rounded-full mb-6 border border-gray-100">
            <MessageSquare size={48} className="text-[#0a3622]" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Messages</h1>
          <p className="text-gray-500 max-w-md mx-auto mb-8">
            You don't have any messages yet. When a driver accepts your booking, you will be able to chat with them here to arrange pickup details.
          </p>
          <span className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg font-bold text-sm">
            Chat feature coming soon!
          </span>
        </div>
      </div>
    </div>
  );
}