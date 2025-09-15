'use client';

import { DashboardLayout } from '@/components/dashboard/layout';
import { EMICalculator } from '@/components/emi/emi-calculator';

export default function EMIPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">EMI Calculator</h1>
          <p className="text-gray-600 mt-2">
            Calculate loan EMIs with detailed amortization schedules
          </p>
        </div>
        <EMICalculator />
      </div>
    </DashboardLayout>
  );
}