'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import YouTube, { YouTubeEvent, YouTubePlayer } from 'react-youtube';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Lock, CheckCircle, PlayCircle, Menu } from 'lucide-react';
import ChatGPTBot from '@/components/ChatGPTBot';

interface LectureInfo {
  id: number;
  title: string;
  description: string;
  youtube_url: string;
  thumbnail_url: string;
  duration: number;
  previousLectureId: number | null;
  nextLectureId: number | null;
  locked: boolean;
  course_id: number;
}

interface TreeLecture {
  id: number;
  title: string;
  thumbnail_url: string;
  duration: number;
  is_completed: boolean;
  is_locked: boolean;
  week_id: number;
}

interface TreeWeek {
  id: number;
  title: string;
  lectures: TreeLecture[];
}

export default function LearningPage() {
  const { courseSlug, lectureId } = useParams();
  const router = useRouter();
  
  const [lectureInfo, setLectureInfo] = useState<LectureInfo | null>(null);
  const [tree, setTree] = useState<TreeWeek[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [progress, setProgress] = useState(0); // seconds
  const [isCompleted, setIsCompleted] = useState(false);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Fetch standard data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Get lecture details
        const { data: vData } = await api.get(`/lectures/${lectureId}`);
        setLectureInfo(vData);

        // Get tree for sidebar
        const { data: tData } = await api.get(`/courses/${courseSlug}/tree`);
        setTree(tData.weeks);

        // Get actual user progress
        const { data: pData } = await api.get(`/progress/lectures/${lectureId}`);
        setProgress(pData.last_position_seconds || 0);
        setIsCompleted(pData.is_completed || false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load lecture');
      } finally {
        setLoading(false);
      }
    };

    if (lectureId && courseSlug) {
      fetchData();
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [lectureId, courseSlug]);

  // Sync progress every 10 seconds
  const startProgressSync = (player: YouTubePlayer) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(async () => {
      try {
        const currentTime = await player.getCurrentTime();
        await api.post(`/progress/lectures/${lectureId}`, {
          last_position_seconds: Math.floor(currentTime),
          is_completed: isCompleted,
        });
      } catch (e) {
        console.error('Progress sync error', e);
      }
    }, 10000);
  };

  const stopProgressSync = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const onPlayerReady = (event: YouTubeEvent) => {
    playerRef.current = event.target;
    if (progress > 0) {
      event.target.seekTo(progress, true);
    }
  };

  const onPlayerStateChange = (event: YouTubeEvent) => {
    // 1 is Playing
    if (event.data === 1) {
      startProgressSync(event.target);
    } else {
      stopProgressSync();
    }
    
    // 0 is Ended
    if (event.data === 0 && !isCompleted) {
      handleLectureComplete();
    }
  };

  const [countdown, setCountdown] = useState<number | null>(null);

  const handleLectureComplete = async () => {
    try {
      if (playerRef.current) {
        const currentTime = await playerRef.current.getCurrentTime();
        await api.post(`/progress/lectures/${lectureId}`, {
          last_position_seconds: Math.floor(currentTime),
          is_completed: true,
        });
        setIsCompleted(true);
        
        // Refresh the tree for the sidebar
        const { data: tData } = await api.get(`/courses/${courseSlug}/tree`);
        setTree(tData.weeks);

        // Auto-navigate to next lecture if available
        if (lectureInfo?.nextLectureId) {
          setCountdown(5);
          const timer = setInterval(() => {
            setCountdown(prev => {
              if (prev && prev > 1) return prev - 1;
              clearInterval(timer);
              router.push(`/learn/${courseSlug}/${lectureInfo.nextLectureId}`);
              return null;
            });
          }, 1000);
        }
      }
    } catch (e) {
      console.error('Failed to mark complete', e);
    }
  };

  // Helper to extract lecture ID from YT URL
  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : url; // fallback mostly assuming ID could be direct
  };

  if (loading) return <div className="p-10 text-center">Loading learning interface...</div>;

  if (error) return (
    <div className="p-10 text-center flex-grow flex flex-col items-center justify-center">
      <div className="bg-red-50 text-red-600 p-6 rounded-xl max-w-lg border border-red-100">
        <Lock className="h-12 w-12 mx-auto mb-4 text-red-400" />
        <h2 className="text-xl font-bold mb-2">Access Denied</h2>
        <p>{error}</p>
        <Link href={`/learn/${courseSlug}`} className="mt-6 inline-block bg-indigo-600 text-white px-6 py-2 rounded font-medium">
          View Curriculum
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex flex-grow h-[calc(100vh-64px)] overflow-hidden bg-white">
      
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} flex-shrink-0 border-r border-gray-200 overflow-y-auto bg-gray-50 transition-all duration-300 ease-in-out`}>
        <div className="p-4 border-b border-gray-200 bg-white sticky top-0 z-10 font-bold text-gray-800 flex justify-between items-center">
          <span>Course Curriculum</span>
          <Link href={`/learn/${courseSlug}`} className="text-indigo-600 text-sm font-medium">Overview</Link>
        </div>
        
        <div className="p-2 space-y-4">
          {tree.map((week, idx) => (
            <div key={week.id} className="mb-4">
              <h3 className="px-3 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">{`Week ${idx + 1}: ${week.title}`}</h3>
              <ul className="space-y-1">
                {week.lectures.map((v) => {
                  const isActive = v.id.toString() === lectureId;
                  
                  return (
                    <li key={v.id}>
                      <Link 
                        href={v.is_locked ? '#' : `/learn/${courseSlug}/${v.id}`}
                        className={`flex px-3 py-2 rounded-lg items-start text-sm ${
                          isActive ? 'bg-indigo-100 text-indigo-900 font-semibold' : 
                          v.is_locked ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-200 text-gray-700'
                        }`}
                        onClick={(e) => v.is_locked && e.preventDefault()}
                      >
                        <div className="mt-0.5 mr-3 flex-shrink-0">
                          {v.thumbnail_url ? (
                            <div className="w-12 h-8 rounded overflow-hidden relative border border-gray-200">
                               <img src={v.thumbnail_url} alt="" className="w-full h-full object-cover" />
                               {v.is_locked && (
                                  <div className="absolute inset-0 bg-gray-900/40 flex items-center justify-center">
                                    <Lock className="h-2 w-2 text-white" />
                                  </div>
                               )}
                            </div>
                          ) : (
                            v.is_completed ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : v.is_locked ? (
                              <Lock className="h-4 w-4 text-gray-400" />
                            ) : (
                              <PlayCircle className={`h-4 w-4 ${isActive ? 'text-indigo-600' : 'text-gray-400'}`} />
                            )
                          )}
                        </div>
                        <span>{v.title}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col overflow-y-auto relative">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-4 left-4 z-20 bg-white/80 backdrop-blur-sm p-1.5 rounded shadow-sm border border-gray-200 text-gray-600 hover:text-indigo-600 transition"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="w-full bg-black aspect-video flex-shrink-0 relative">
          {countdown !== null && (
            <div className="absolute inset-0 z-30 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-white">
              <div className="text-xl font-bold mb-4">Lesson Completed!</div>
              <div className="text-6xl font-black mb-6 text-indigo-400">{countdown}</div>
              <div className="text-gray-300">Next lesson starting soon...</div>
              <button 
                onClick={() => setCountdown(null)}
                className="mt-8 text-sm text-gray-400 border border-gray-700 px-4 py-1.5 rounded-full hover:bg-gray-800 transition"
              >
                Cancel Auto-play
              </button>
            </div>
          )}
          {lectureInfo?.youtube_url && (
            <YouTube
              videoId={getYouTubeId(lectureInfo.youtube_url)}
              opts={{
                width: '100%',
                height: '100%',
                playerVars: {
                  autoplay: 1,
                  rel: 0,
                  modestbranding: 1
                }
              }}
              className="w-full h-full"
              onReady={onPlayerReady}
              onStateChange={onPlayerStateChange}
            />
          )}
        </div>

        <div className="max-w-4xl mx-auto px-6 py-8 w-full">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Course Progress</span>
              <span className="text-sm font-bold text-indigo-600">
                {Math.round((tree.flatMap(w => w.lectures).filter(l => l.is_completed).length / tree.flatMap(w => w.lectures).length) * 100 || 0)}%
              </span>
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full transition-all duration-1000 ease-out"
                style={{ width: `${(tree.flatMap(w => w.lectures).filter(l => l.is_completed).length / tree.flatMap(w => w.lectures).length) * 100 || 0}%` }}
              ></div>
            </div>
          </div>

          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{lectureInfo?.title}</h1>
              {isCompleted ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Completed
                </span>
              ) : (
                <button 
                  onClick={handleLectureComplete}
                  className="inline-flex items-center px-3 py-1 rounded text-sm font-medium bg-gray-100 text-gray-800 hover:bg-gray-200 transition"
                >
                  Mark as Complete
                </button>
              )}
            </div>

            <div className="flex space-x-3">
              <Link
                href={lectureInfo?.previousLectureId ? `/learn/${courseSlug}/${lectureInfo.previousLectureId}` : '#'}
                className={`flex items-center px-4 py-2 border rounded shadow-sm text-sm font-medium ${
                  lectureInfo?.previousLectureId 
                    ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50' 
                    : 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                onClick={(e) => !lectureInfo?.previousLectureId && e.preventDefault()}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Link>
              <Link
                href={lectureInfo?.nextLectureId ? `/learn/${courseSlug}/${lectureInfo.nextLectureId}` : '#'}
                className={`flex items-center px-4 py-2 border rounded shadow-sm text-sm font-medium ${
                  lectureInfo?.nextLectureId 
                    ? 'bg-indigo-600 border-transparent text-white hover:bg-indigo-700' 
                    : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                onClick={(e) => !lectureInfo?.nextLectureId && e.preventDefault()}
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
          </div>

          <div className="prose max-w-none text-gray-700">
            <h3 className="text-lg font-semibold mb-2">Lesson Description</h3>
            <p className="whitespace-pre-line leading-relaxed">{lectureInfo?.description}</p>
          </div>
        </div>
      </div>
      
      <ChatGPTBot courseId={lectureInfo?.course_id ? String(lectureInfo.course_id) : undefined} lectureId={String(lectureId)} />
    </div>
  );
}
