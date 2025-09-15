"use client";

import { useAuthContext } from "@/lib/auth-context";
import { DashboardLayout } from "@/components/dashboard/layout";
import { DashboardOverview } from "@/components/dashboard/overview";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Dashboard() {
  const { user, loading, isDemoMode } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && !isDemoMode) {
      router.push("/auth/signin");
    }
  }, [user, loading, isDemoMode, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!user && !isDemoMode) {
    return null;
  }

  return (
    <DashboardLayout>
      <DashboardOverview />
    </DashboardLayout>
  );
}
