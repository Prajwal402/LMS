'use client';

import Link from 'next/link';
import { Book, Clock, User, CheckCircle, ArrowRight } from 'lucide-react';

interface CourseCardProps {
  course: {
    id: number;
    title: string;
    slug: string;
    description: string;
    category: string;
    thumbnail_url?: string;
    instructor_name?: string;
    total_lectures?: number;
    total_duration?: number;
    completed_lectures?: number;
  };
  isEnrolled?: boolean;
}

export default function CourseCard({ course, isEnrolled }: CourseCardProps) {
  const durationHours = Math.round((course.total_duration || 0) / 3600);
  const progress = course.total_lectures && course.completed_lectures 
    ? Math.round((course.completed_lectures / course.total_lectures) * 100) 
    : 0;

  return (
    <div className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* Thumbnail */}
      <div className="relative h-48 w-full overflow-hidden bg-gray-100">
        {course.thumbnail_url ? (
          <img 
            src={course.thumbnail_url} 
            alt={course.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/indigo/white?text=Thumbnail+Not+Found';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Book className="h-12 w-12 text-indigo-200" />
          </div>
        )}
        {isEnrolled && (
          <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-lg">
            <CheckCircle className="h-3 w-3 mr-1" />
            Enrolled
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex-grow flex flex-col">
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-wider rounded">
            {course.category && course.category.trim() !== '' ? course.category : 'General'}
          </span>
          <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
            <User className="h-3 w-3" /> {course.instructor_name || 'Instructor'}
          </span>
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors line-clamp-1">
          {course.title}
        </h3>
        
        <p className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed">
          {course.description}
        </p>

        {/* Stats */}
        <div className="flex items-center space-x-4 mb-6 text-gray-400 text-xs">
          <div className="flex items-center">
            <Book className="h-3.5 w-3.5 mr-1" />
            {course.total_lectures || 0} Lectures
          </div>
          <div className="flex items-center">
            <Clock className="h-3.5 w-3.5 mr-1" />
            {durationHours > 0 ? `${durationHours}h+` : 'Under 1h'}
          </div>
        </div>

        {/* Progress for Enrolled */}
        {isEnrolled && (
          <div className="mb-6">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold text-gray-600">Your Progress</span>
              <span className="text-xs font-bold text-indigo-600">{progress}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div 
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-1000" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-auto pt-4 flex gap-3">
          <Link 
            href={isEnrolled ? `/learn/${course.slug}` : `/courses/${course.slug}`}
            className={`flex-1 text-center py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center
              ${isEnrolled 
                ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-100'}`}
          >
            {isEnrolled ? 'Continue Learning' : 'View Course'}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
