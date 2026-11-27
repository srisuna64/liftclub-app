'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, User, Image as ImageIcon } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState('');

  // Form states
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      
      setEmail(session.user.email || '');
      setUserId(session.user.id);

      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      
      if (data) {
        setFullName(data.full_name || '');
        setAvatarUrl(data.avatar_url || '');
      }
      setLoading(false);
    }
    loadProfile();
  }, [router]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    try {
      setUploading(true);
      if (!e.target.files || e.target.files.length === 0) return;

      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      setAvatarUrl(data.publicUrl);

      // Automatically save the new URL to the database
      await supabase
        .from('profiles')
        .update({ avatar_url: data.publicUrl })
        .eq('id', userId);

    } catch (error: any) {
      alert('Error uploading image: ' + error.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        avatar_url: avatarUrl,
      })
      .eq('id', userId);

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile</h1>
          <p className="text-gray-500 mb-8">Manage your personal information.</p>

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
              
              {/* PHOTO UPLOADER */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 mb-6 flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-[#0a3622] text-white flex items-center justify-center text-3xl font-bold border-4 border-white shadow-md">
                      {fullName?.charAt(0) || 'U'}
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      Wait...
                    </div>
                  )}
                </div>
                
                <div className="text-center md:text-left flex-1">
                  <h4 className="font-bold text-gray-900 mb-1">Profile Photo</h4>
                  <p className="text-sm text-gray-500 mb-4">Upload a picture from your device to personalize your account.</p>
                  
                  <label className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-bold text-sm cursor-pointer hover:bg-gray-50 transition shadow-sm">
                    <ImageIcon size={16} />
                    Choose from Gallery
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleUpload} 
                      disabled={uploading}
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                  <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Email Address (Read-only)</label>
                  <input type="email" value={email} disabled className="w-full p-3 bg-gray-100 border border-gray-200 rounded-lg outline-none text-gray-500 cursor-not-allowed" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving || uploading} className="w-full bg-[#0a3622] text-white font-bold text-lg py-4 rounded-xl hover:bg-[#144a31] transition disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}