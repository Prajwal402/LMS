'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';
import { LogOut, BookOpen, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();

  if (pathname === '/login') {
    return null; // The SWAYAM login page has its own custom header
  }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2 text-indigo-600 font-bold text-xl">
              <BookOpen className="h-6 w-6" />
              <span>ModernLMS</span>
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            {!loading && user ? (
              <>
                <Link href="/courses" className={`text-sm font-medium transition-colors ${pathname === '/courses' ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>
                  Browse
                </Link>
                <Link href="/my-courses" className={`text-sm font-medium transition-colors ${pathname === '/my-courses' ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>
                  My Courses
                </Link>
                <Link href="/copilot" className={`text-sm font-medium transition-colors ${pathname === '/copilot' ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>
                  AI Copilot
                </Link>
                <div className="flex items-center space-x-2 ml-4 px-3 py-2 rounded-md bg-gray-50 text-sm font-medium text-gray-700">
                  <User className="h-4 w-4" />
                  <span>{user.name}</span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : !loading && (
              <>
                <Link href="/login" className="text-gray-600 hover:text-indigo-600 font-medium px-3 py-2">
                  Log in
                </Link>
                <Link href="/register" className="bg-indigo-600 text-white hover:bg-indigo-700 font-medium px-4 py-2 rounded-lg transition-colors">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
