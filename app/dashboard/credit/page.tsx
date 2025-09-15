"use client";

import { DashboardLayout } from "@/components/dashboard/layout";
import { CreditScoreImprovement } from "@/components/credit/credit-score-improvement";

export default function CreditPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Credit Score Improvement
          </h1>
          <p className="text-gray-600 mt-2">
            Improve your credit health with personalized strategies (ONLY DEMO)
          </p>
        </div>
        <CreditScoreImprovement />
      </div>
    </DashboardLayout>
  );
}
