'use client';

import { DashboardLayout } from '@/components/dashboard/layout';
import { GoalsTracker } from '@/components/goals/goals-tracker';

export default function GoalsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Financial Goals</h1>
          <p className="text-gray-600 mt-2">
            Set and track your financial goals with AI-powered strategies
          </p>
        </div>
        <GoalsTracker />
      </div>
    </DashboardLayout>
  );
}