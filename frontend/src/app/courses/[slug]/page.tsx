'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { PlayCircle, Clock, BookOpen, Layers, User as UserIcon, CheckCircle, ArrowRight } from 'lucide-react';

interface CourseDetails {
  id: number;
  title: string;
  description: string;
  instructor_name: string;
  thumbnail_url: string;
  stats: {
    total_weeks: number;
    total_lectures: number;
  };
  curriculum: Array<{
    id: number;
    title: string;
    lectures: Array<{
      title: string;
      duration: number;
    }>;
  }>;
}

export default function CourseOverviewPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const { data } = await api.get(`/courses/${slug}`);
        setCourse(data);

        if (user) {
          const enrollRes = await api.get(`/enrollments/${data.id}`);
          setIsEnrolled(enrollRes.data.is_enrolled);
        }
      } catch (error) {
        console.error('Failed to fetch course details or enrollment', error);
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchCourseData();
  }, [slug, user]);

  const handleEnroll = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setEnrolling(true);
    try {
      const { data } = await api.post('/enrollments', { course_id: course?.id });
      setIsEnrolled(true);
      // Redirect to the learning page using the course slug
      router.push(`/learn/${slug}`);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const handleContinue = () => {
    router.push(`/learn/${slug}`);
  };

  if (loading || authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!course) return <div className="p-10 text-center text-red-500">Course not found</div>;

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-indigo-900 text-white py-20 relative overflow-hidden">
        {/* Abstract Background Decoration */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-2 text-indigo-300 mb-6 font-medium uppercase tracking-widest text-xs">
              <BookOpen className="h-4 w-4" />
              <span>Professional Course</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight">
              {course.title}
            </h1>
            <p className="text-xl text-indigo-100/90 leading-relaxed mb-8">
              {course.description}
            </p>
            
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center mr-3 border border-indigo-400/30">
                  <UserIcon className="h-5 w-5 text-indigo-200" />
                </div>
                <div>
                  <p className="text-indigo-300 text-xs">Instructor</p>
                  <p className="font-bold">{course.instructor_name}</p>
                </div>
              </div>
              <div className="h-10 w-px bg-white/10 hidden sm:block"></div>
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-indigo-400 mr-2" />
                <span>8.5 Hours of content</span>
              </div>
              <div className="flex items-center">
                <Layers className="h-5 w-5 text-indigo-400 mr-2" />
                <span>{course.stats.total_lectures} Lessons</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left Column: Details */}
          <div className="lg:col-span-2 py-12">
            <div className="space-y-12">
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <span className="w-1.5 h-6 bg-indigo-600 rounded-full mr-3"></span>
                  About this course
                </h2>
                <div className="prose prose-lg text-gray-600 max-w-none leading-relaxed">
                  <p>
                    This is a comprehensive learning path designed for {course.instructor_name}'s students. 
                    In this course, you will cover everything from the basic fundamentals to advanced 
                    concepts through {course.stats.total_lectures} detailed lessons.
                  </p>
                  <p className="mt-4">
                    The course is structured into {course.stats.total_weeks} distinct weeks, 
                    each focusing on specific learning outcomes. The strict learning order 
                    ensures you master each concept before moving forward.
                  </p>
                </div>
              </section>

              <section className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-8">What you will learn</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    'Master industry standard practices',
                    'Build real-world professional projects',
                    'Understand underlying architectures',
                    'Optimized for performance and scale',
                    'Certification of completion provided',
                    'Access to exclusive course community'
                  ].map((item, i) => (
                    <div key={i} className="flex items-start space-x-3">
                      <div className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                      </div>
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <span className="w-1.5 h-6 bg-indigo-600 rounded-full mr-3"></span>
                  Course Curriculum
                </h2>
                <div className="space-y-4">
                  {course.curriculum?.map((week, idx) => (
                    <div key={week.id} className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                      <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b border-gray-200">
                        <span className="font-bold text-gray-900">Week {idx + 1}: {week.title}</span>
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">{week.lectures.length} Lectures</span>
                      </div>
                      <div className="divide-y divide-gray-100">
                        {week.lectures.map((lecture, lIdx) => (
                          <div key={lIdx} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                            <div className="flex items-center space-x-4">
                              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                {lIdx + 1}
                              </div>
                              <span className="text-gray-700 font-medium">{lecture.title}</span>
                            </div>
                            <div className="flex items-center text-gray-400 text-sm">
                              <Clock className="h-4 w-4 mr-1.5" />
                              {Math.floor(lecture.duration / 60)}:{(lecture.duration % 60).toString().padStart(2, '0')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          {/* Right Column: Enrollment Card */}
          <div className="lg:py-12">
            <div className="bg-white rounded-3xl shadow-2xl shadow-gray-200 border border-gray-100 p-8 sticky top-24">
              <div className="aspect-video rounded-2xl bg-gray-900 mb-8 overflow-hidden group relative shadow-inner">
                {course.thumbnail_url ? (
                  <img 
                    src={course.thumbnail_url} 
                    alt={course.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/indigo/white?text=Thumbnail+Not+Found';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-indigo-900/10">
                    <BookOpen className="h-12 w-12 text-indigo-300" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <PlayCircle className="h-16 w-16 text-white drop-shadow-lg" />
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Lifetime Access</p>
                  <div className="flex items-center">
                    <span className="text-4xl font-extrabold text-gray-900">Free</span>
                    <span className="ml-2 text-gray-400 line-through text-lg font-medium">$99.00</span>
                  </div>
                </div>

                {isEnrolled ? (
                  <button
                    onClick={handleContinue}
                    className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition-all flex items-center justify-center group shadow-lg shadow-indigo-100"
                  >
                    <span>Continue Learning</span>
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                ) : (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className={`w-full ${enrolling ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'} text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-indigo-100 flex items-center justify-center`}
                  >
                    {enrolling ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <CheckCircle className="mr-2 h-5 w-5" />
                        {user ? 'Enroll Now' : 'Sign in to Enroll'}
                      </>
                    )}
                  </button>
                )}

                <div className="pt-6 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Course includes:</h4>
                  <ul className="space-y-3">
                    <li className="flex items-center text-sm text-gray-600">
                      <PlayCircle className="h-4 w-4 text-indigo-500 mr-2" />
                      {course.stats.total_lectures} downloadable lessons 
                    </li>
                    <li className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 text-indigo-500 mr-2" />
                      Self-paced learning
                    </li>
                    <li className="flex items-center text-sm text-gray-600">
                      <BookOpen className="h-4 w-4 text-indigo-500 mr-2" />
                      Structured weekly curriculum
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
