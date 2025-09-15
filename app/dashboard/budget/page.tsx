'use client';

import { DashboardLayout } from '@/components/dashboard/layout';
import { BudgetPlanner } from '@/components/budget/budget-planner';

export default function BudgetPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Budget Planner</h1>
          <p className="text-gray-600 mt-2">
            Create personalized budgets with AI-powered recommendations
          </p>
        </div>
        <BudgetPlanner />
      </div>
    </DashboardLayout>
  );
}