'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, User, Car, ShieldCheck } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');

  // Form states
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [plate, setPlate] = useState('');

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      
      setEmail(session.user.email || '');

      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      
      if (data) {
        setFullName(data.full_name || '');
        setAvatarUrl(data.avatar_url || '');
        setMake(data.vehicle_make || '');
        setModel(data.vehicle_model || '');
        setPlate(data.vehicle_plate || '');
      }
      setLoading(false);
    }
    loadProfile();
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        avatar_url: avatarUrl,
        vehicle_make: make,
        vehicle_model: model,
        vehicle_plate: plate
      })
      .eq('id', session.user.id);

    if (error) {
      setMessage('Error saving: ' + error.message);
    } else {
      setMessage('Profile updated successfully!');
      router.refresh();
    }
    setSaving(false);
  }

  if (loading) return <div className="min-h-screen bg-[#f8f9fa] p-10 flex justify-center items-center text-gray-500">Loading profile...</div>;

  return (
    <div className="min-h-screen bg-[#f8f9fa] p-10 flex justify-center font-sans">
      <div className="max-w-3xl w-full">
        <Link href="/" className="text-sm text-[#0a3622] font-bold hover:underline mb-6 flex items-center gap-2">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile & Settings</h1>
          <p className="text-gray-500 mb-8">Manage your personal information and vehicle details.</p>

          {message && (
            <div className={`p-4 rounded-xl mb-6 font-bold ${message.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-8">
            
            {/* Account Info */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User size={18} /> Account Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                  <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Email Address (Read-only)</label>
                  <input type="email" value={email} disabled className="w-full p-3 bg-gray-100 border border-gray-200 rounded-lg outline-none text-gray-500 cursor-not-allowed" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Avatar Image URL (Optional)</label>
                  <input type="url" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://example.com/photo.jpg" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
                </div>
              </div>
            </div>

            <hr className="border-gray-100" />

            {/* Vehicle Info */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Car size={18} /> Vehicle Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Make</label>
                  <input type="text" value={make} onChange={(e) => setMake(e.target.value)} placeholder="Toyota" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Model</label>
                  <input type="text" value={model} onChange={(e) => setModel(e.target.value)} placeholder="Fortuner" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">License Plate</label>
                  <input type="text" value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="ABC 123 GP" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="w-full bg-[#0a3622] text-white font-bold text-lg py-4 rounded-xl hover:bg-[#144a31] transition">
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}