'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { Lock, CheckCircle, PlayCircle, ChevronLeft } from 'lucide-react';

interface Lecture {
  id: number;
  title: string;
  thumbnail_url: string;
  duration: number;
  is_completed: boolean;
  is_locked: boolean;
}

interface Week {
  id: number;
  title: string;
  lectures: Lecture[];
}

export default function CourseCurriculumPage() {
  const { courseSlug } = useParams();
  const router = useRouter();
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTree = async () => {
      try {
        const { data } = await api.get(`/courses/${courseSlug}/tree`);
        setWeeks(data.weeks);
        
        // Auto-redirect to first unlocked lecture
        const allLectures = data.weeks.flatMap((w: Week) => w.lectures);
        const firstUnlocked = allLectures.find((l: Lecture) => !l.is_locked);
        if (firstUnlocked) {
          router.replace(`/learn/${courseSlug}/${firstUnlocked.id}`);
        }
      } catch (error) {
        console.error('Failed to fetch tree', error);
      } finally {
        setLoading(false);
      }
    };
    if (courseSlug) fetchTree();
  }, [courseSlug, router]);

  if (loading) return <div className="p-10 text-center">Loading curriculum...</div>;

  const handleLectureClick = (lecture: Lecture) => {
    if (!lecture.is_locked) {
      router.push(`/learn/${courseSlug}/${lecture.id}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow">
      <div className="mb-8">
        <Link href={`/courses/${courseSlug}`} className="text-indigo-600 hover:text-indigo-800 flex items-center mb-4 transition">
           <ChevronLeft className="h-4 w-4 mr-1" />
           Back to Overview
        </Link>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Course Curriculum</h1>
        <p className="text-gray-600">Complete lessons in order to unlock the next ones.</p>
      </div>

      <div className="space-y-6">
        {weeks.map((week, idx) => (
          <div key={week.id} className="bg-white border text-gray-800 border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">
                Week {idx + 1}: {week.title}
              </h2>
            </div>
            <ul className="divide-y divide-gray-200">
              {week.lectures.map((lecture) => (
                <li
                  key={lecture.id}
                  onClick={() => handleLectureClick(lecture)}
                  className={`flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors ${
                    lecture.is_locked ? 'cursor-not-allowed opacity-60 bg-gray-50' : 'cursor-pointer'
                  }`}
                >
                  <div className="flex items-center">
                    <div className="flex-shrink-0 mr-4 relative group">
                      {lecture.thumbnail_url ? (
                         <div className="w-24 h-14 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0 relative">
                            <img src={lecture.thumbnail_url} alt={lecture.title} className="w-full h-full object-cover" />
                            {lecture.is_locked ? (
                              <div className="absolute inset-0 bg-gray-900/60 flex items-center justify-center">
                                <Lock className="h-4 w-4 text-white" />
                              </div>
                            ) : (
                              <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <PlayCircle className="h-6 w-6 text-white" />
                              </div>
                            )}
                         </div>
                      ) : (
                        lecture.is_completed ? (
                          <CheckCircle className="h-6 w-6 text-green-500" />
                        ) : lecture.is_locked ? (
                          <Lock className="h-6 w-6 text-gray-400" />
                        ) : (
                          <PlayCircle className="h-6 w-6 text-indigo-500" />
                        )
                      )}
                    </div>
                    <div>
                      <h3 className={`text-md font-medium ${lecture.is_locked ? 'text-gray-500' : 'text-gray-900'}`}>
                        {lecture.title}
                      </h3>
                      <p className="text-sm text-gray-500">{Math.floor(lecture.duration / 60)} mins</p>
                    </div>
                  </div>
                  
                  {lecture.is_locked && (
                    <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-md font-medium">
                      Locked
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}

        {weeks.length === 0 && (
          <div className="text-center py-10 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">No lessons available for this course yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
