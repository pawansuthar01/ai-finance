'use client';

import { DashboardLayout } from '@/components/dashboard/layout';
import { TaxCalculator } from '@/components/tax/tax-calculator';

export default function TaxPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tax Calculator</h1>
          <p className="text-gray-600 mt-2">
            Calculate your income tax with optimization strategies
          </p>
        </div>
        <TaxCalculator />
      </div>
    </DashboardLayout>
  );
}