'use client';

import Link from 'next/link';
import { ArrowLeft, Globe, Shield, CreditCard, HelpCircle, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) router.push('/login');
    }
    checkAuth();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] p-6 md:p-10 flex justify-center font-sans">
      <div className="max-w-3xl w-full">
        <Link href="/" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
          
          {/* Help & Support */}
          <Link href="/settings/help" className="block p-6 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition">
            <div className="flex items-center gap-4">
              <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                <HelpCircle size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Help & Support</h3>
                <p className="text-sm text-gray-500">FAQs, contact us, and safety tips</p>
              </div>
            </div>
            <ChevronRight className="text-gray-400" />
          </Link>

          {/* Language */}
          <Link href="/settings/language" className="block p-6 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition">
            <div className="flex items-center gap-4">
              <div className="bg-purple-50 p-3 rounded-xl text-purple-600">
                <Globe size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Language</h3>
                <p className="text-sm text-gray-500">English (South Africa)</p>
              </div>
            </div>
            <ChevronRight className="text-gray-400" />
          </Link>

          {/* Privacy */}
          <Link href="/settings/privacy" className="block p-6 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition">
            <div className="flex items-center gap-4">
              <div className="bg-green-50 p-3 rounded-xl text-green-600">
                <Shield size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Privacy & Security</h3>
                <p className="text-sm text-gray-500">Blocked users, data sharing</p>
              </div>
            </div>
            <ChevronRight className="text-gray-400" />
          </Link>

          {/* Payment */}
          <Link href="/settings/payments" className="block p-6 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition">
            <div className="flex items-center gap-4">
              <div className="bg-orange-50 p-3 rounded-xl text-orange-600">
                <CreditCard size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Payment Methods</h3>
                <p className="text-sm text-gray-500">Cards, bank accounts</p>
              </div>
            </div>
            <ChevronRight className="text-gray-400" />
          </Link>

        </div>
      </div>
    </div>
  );
}