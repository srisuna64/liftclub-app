'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Compass } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    if (isLogin) {
      // Sign In
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setErrorMsg(error.message);
      else {
        router.push('/');
        router.refresh();
      }
    } else {
      // Sign Up
      const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });
      
      if (error) {
        setErrorMsg(error.message);
      } else {
        // Create a profile row for this user
        if (data.user) {
          await supabase.from('profiles').insert([
            { id: data.user.id, full_name: fullName, role: 'both' }
          ]);
        }
        alert("Account created! Please sign in.");
        setIsLogin(true);
      }
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#0a3622] flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl">
        
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="bg-lime-400 p-2 rounded-lg flex items-center justify-center">
            <Compass size={24} className="text-[#0a3622]" />
          </div>
          <h1 className="text-3xl font-bold text-[#0a3622]">LiftClub</h1>
        </div>

        <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
          {isLogin ? 'Welcome back' : 'Create an account'}
        </h2>

        {errorMsg && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-sm font-medium text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]"
                placeholder="Bright"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#0a3622]"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0a3622] text-white font-bold text-lg py-3 rounded-xl hover:bg-[#144a31] transition mt-4"
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); }}
            className="text-[#0a3622] font-bold hover:underline"
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}