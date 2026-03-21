import Link from 'next/link';
import { ArrowRight, BookOpen, GraduationCap, Zap } from 'lucide-react';
import ChatGPTBot from '@/components/ChatGPTBot';

export default function Home() {
  return (
    <div className="flex-grow">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center space-x-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-bold mb-8 animate-fade-in">
              <Zap className="h-4 w-4" />
              <span>New: Advanced Node.js Masterclass is now live!</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight mb-8 leading-tight">
              Master the Future of <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Web Development</span>
            </h1>
            
            <p className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed">
              Structured, professional-grade courses designed to take you from beginner to expert. 
              Learn through real projects and track your progress in real-time.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                href="/courses" 
                className="w-full sm:w-auto px-10 py-5 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 hover:scale-105 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center group"
              >
                Explore All Courses
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                href="/register" 
                className="w-full sm:w-auto px-10 py-5 bg-white text-indigo-600 font-bold rounded-2xl border-2 border-indigo-50 hover:bg-indigo-50 transition-all flex items-center justify-center"
              >
                Get Started for Free
              </Link>
            </div>
          </div>
        </div>
        
        {/* Background blobs */}
        <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-violet-100/50 rounded-full blur-3xl opacity-50"></div>
      </section>

      {/* Stats/Features Section */}
      <section className="py-20 bg-gray-50/50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { 
                icon: <BookOpen className="h-8 w-8 text-indigo-600" />, 
                title: "Expert Content", 
                desc: "Learn from industry experts with real-world experience." 
              },
              { 
                icon: <GraduationCap className="h-8 w-8 text-indigo-600" />, 
                title: "Guided Path", 
                desc: "Step-by-step curriculum designed for maximum retention." 
              },
              { 
                icon: <Zap className="h-8 w-8 text-indigo-600" />, 
                title: "Track Progress", 
                desc: "Always know where you left off with integrated tracking." 
              }
            ].map((feature, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Floating AI Assistant */}
      <ChatGPTBot mode="drawer" />
    </div>
  );
}
