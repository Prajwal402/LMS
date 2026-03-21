'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';
import { BookOpen, Shield, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setVerifying(true);
    
    // Simulate verification delay matching the CAPTCHA feeling
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.accessToken, data.user);
      router.push('/courses');
    } catch (err: any) {
      console.error('Login failed:', err);
      const message = err.response?.data?.message || err.message;
      if (!err.response) {
        setError(`Network Error: Cannot reach ${api.defaults.baseURL}. Please check if your backend is running and CORS is allowed.`);
      } else {
        setError(message || 'Failed to login. Please try again.');
      }
      setVerifying(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Top Header */}
      <header className="w-full bg-white border-b border-gray-200 py-3 shadow-sm z-10 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-12">
          {/* Logo Section */}
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center group">
              <div className="flex flex-col border border-gray-300 rounded px-3 py-1 bg-white group-hover:bg-gray-50 transition">
                <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest text-center">Free Online Education</span>
                <div className="flex items-center text-blue-600 font-extrabold text-2xl lowercase tracking-tight">
                  swayam<span className="bg-orange-400 w-1.5 h-1.5 rounded-full ml-0.5 self-end mb-1.5"></span>
                </div>
              </div>
            </Link>
            
            <div className="hidden md:flex items-center text-gray-800 space-x-2 border-l border-gray-300 pl-6">
              <Shield className="h-8 w-8 text-gray-700" />
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold">Ministry of</span>
                <span className="text-sm font-bold">Education</span>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link href="#" className="text-[14px] font-medium text-gray-600 hover:text-blue-600 transition-colors">About Swayam</Link>
            <Link href="#" className="text-[14px] font-medium text-gray-600 hover:text-blue-600 transition-colors">All Courses</Link>
            <Link href="#" className="text-[14px] font-medium text-gray-600 hover:text-blue-600 transition-colors">Partner Institutions</Link>
            <Link href="#" className="text-[14px] font-medium text-gray-600 hover:text-blue-600 transition-colors">Local Chapters</Link>
            <Link href="#" className="text-[14px] font-medium text-gray-600 hover:text-blue-600 transition-colors">Swayam Plus</Link>
          </nav>
        </div>
      </header>

      {/* Sub Header Notice */}
      <div className="w-full bg-gray-100 py-2 border-b border-gray-200 text-center text-[13px] text-gray-600 px-4">
        Sign In to SWAYAM using your Google (Gmail), Microsoft accounts (MSN, Hotmail etc.), or SWAYAM account. If you don't have one, select <Link href="/register" className="text-blue-600 hover:underline">Sign Up</Link> now to create a new account.
      </div>

      {/* Hero Section */}
      <main className="flex-grow flex relative">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/student-laptop-bg.png" 
            alt="Student studying with laptop" 
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20 md:to-black/40"></div>
        </div>

        <div className="w-full max-w-7xl mx-auto px-4 flex justify-end items-center relative z-10 py-12">
          
          {/* Login Card */}
          <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-[420px] md:mr-8 border border-gray-100">
            <h2 className="text-[22px] font-bold text-gray-800 text-center mb-6">Sign in to SWAYAM</h2>

            {/* OAuth Buttons */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button type="button" className="flex items-center justify-center space-x-2 border border-gray-300 rounded px-3 py-2 bg-white hover:bg-gray-50 transition-colors text-sm text-gray-700 font-medium shadow-sm">
                <svg className="w-4 h-4" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>Sign in with Google</span>
              </button>
              
              <button type="button" className="flex items-center justify-center space-x-2 border border-gray-300 rounded px-3 py-2 bg-white hover:bg-gray-50 transition-colors text-sm text-gray-700 font-medium shadow-sm">
                <svg className="w-4 h-4" viewBox="0 0 23 23">
                  <path fill="#f35325" d="M1 1h10v10H1z" />
                  <path fill="#81bc06" d="M12 1h10v10H12z" />
                  <path fill="#05a6f0" d="M1 12h10v10H1z" />
                  <path fill="#ffba08" d="M12 12h10v10H12z" />
                </svg>
                <span>Sign in with Microsoft</span>
              </button>
            </div>

            <div className="flex items-center mb-6">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="px-3 text-sm text-gray-500 bg-white">Or continue with SWAYAM Account</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded border border-red-100">{error}</div>}
              
              <div className="space-y-1 relative">
                <label className="absolute -top-2 left-2 inline-block bg-white px-1 text-[11px] font-medium text-gray-500">
                  Email
                </label>
                <input
                  type="email"
                  required
                  className="block w-full border border-gray-300 rounded px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1 relative pt-2">
                <label className="absolute top-0 left-2 inline-block bg-white px-1 text-[11px] font-medium text-gray-500">
                  Password
                </label>
                <input
                  type="password"
                  required
                  className="block w-full border border-gray-300 rounded px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div className="flex justify-end mt-1">
                  <Link href="#" className="text-sm text-blue-600 hover:underline">Forgot your password?</Link>
                </div>
              </div>

              {/* Verification Area Simulation */}
              <div className="border border-gray-200 bg-gray-50 p-3 rounded flex items-center justify-between text-sm mt-4">
                <div className="flex items-center space-x-2 text-gray-700">
                  {verifying ? (
                    <Loader2 className="w-5 h-5 animate-spin text-green-600" />
                  ) : (
                    <div className="w-5 h-5 rounded border-2 border-dashed border-gray-300 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    </div>
                  )}
                  <span>{verifying ? 'Verifying...' : 'Ready'}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-gray-400">CLOUDFLARE</span>
                  <span className="text-[8px] text-gray-400">Privacy - Terms</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => router.push('/')}
                  className="w-1/2 py-2.5 px-4 border border-blue-600 hover:bg-blue-50 text-blue-600 rounded text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifying}
                  className={`w-1/2 py-2.5 px-4 relative flex justify-center border border-transparent rounded text-sm font-semibold text-white bg-blue-600 focus:outline-none transition ${verifying ? 'opacity-80 cursor-wait' : 'hover:bg-blue-700'}`}
                >
                  Sign In
                </button>
              </div>

            </form>

            <div className="text-center mt-6 text-[13px] text-gray-600">
              Need a SWAYAM account? <Link href="/register" className="font-semibold text-blue-600 hover:underline">Sign Up</Link>
            </div>

            <div className="flex justify-between items-center mt-8 pt-4 border-t border-gray-100 text-[12px] text-gray-500">
              <Link href="#" className="hover:text-blue-600">Download App</Link>
              <Link href="#" className="hover:text-blue-600">Follow Us</Link>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
