'use client';

import { DashboardLayout } from '@/components/dashboard/layout';
import { AIChat } from '@/components/chat/ai-chat';

export default function ChatPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Financial Chat</h1>
          <p className="text-gray-600 mt-2">
            Ask any financial question and get personalized advice
          </p>
        </div>
        <AIChat />
      </div>
    </DashboardLayout>
  );
}