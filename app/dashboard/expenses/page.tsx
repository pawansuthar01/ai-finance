'use client';

import { DashboardLayout } from '@/components/dashboard/layout';
import { ExpenseTracker } from '@/components/expenses/expense-tracker';

export default function ExpensesPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expense Tracker</h1>
          <p className="text-gray-600 mt-2">
            Track and categorize your daily expenses with smart insights
          </p>
        </div>
        <ExpenseTracker />
      </div>
    </DashboardLayout>
  );
}