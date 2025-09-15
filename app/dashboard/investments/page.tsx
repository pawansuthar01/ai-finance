'use client';

import { DashboardLayout } from '@/components/dashboard/layout';
import { InvestmentAdvisor } from '@/components/investments/investment-advisor';

export default function InvestmentsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Investment Advisor</h1>
          <p className="text-gray-600 mt-2">
            Get personalized investment recommendations based on your profile
          </p>
        </div>
        <InvestmentAdvisor />
      </div>
    </DashboardLayout>
  );
}