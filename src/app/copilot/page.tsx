import Navbar from '@/components/Navbar';
import ChatGPTBot from '@/components/ChatGPTBot';

export const metadata = {
  title: 'AI Copilot | ModernLMS',
  description: 'Your personal AI learning assistant.',
};

export default function CopilotPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <Navbar />
      <main className="flex-1 flex w-full h-full">
        <ChatGPTBot mode="page" />
      </main>
    </div>
  );
}
