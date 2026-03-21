'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { BookOpen, Search, Filter, Book, Layout } from 'lucide-react';
import CourseCard from '@/components/CourseCard';
import Link from 'next/link';

export default function MyCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const { data } = await api.get('/enrollments/my-courses');
        setCourses(data);
      } catch (error) {
        console.error('Failed to fetch my courses', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchMyCourses();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">My Courses</h1>
          <p className="text-gray-500 text-lg">Continue where you left off and master your skills.</p>
        </div>

        {courses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {courses.map((course) => (
              <CourseCard 
                key={course.id} 
                course={course} 
                isEnrolled={true} 
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white rounded-3xl border border-dashed border-gray-200 shadow-sm transition-all hover:bg-white/80">
            <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
              <Layout className="h-10 w-10 text-indigo-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No active enrollments</h3>
            <p className="text-gray-500 max-w-md mx-auto mb-10 leading-relaxed text-lg">
              You haven't enrolled in any courses yet. Start your learning journey today by browsing our library.
            </p>
            <Link 
              href="/courses"
              className="inline-flex items-center bg-indigo-600 text-white font-bold py-4 px-8 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            >
              <BookOpen className="mr-2 h-5 w-5" />
              Browse All Courses
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
