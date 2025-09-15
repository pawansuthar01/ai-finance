"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Menu,
  X,
  Home,
  Calculator,
  MessageCircle,
  Target,
  Receipt,
  TrendingUp,
  CreditCard,
  FileText,
  LogOut,
  User,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuthContext } from "@/lib/auth-context";
import { signOut } from "@/lib/auth";
import { toast } from "sonner";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Budget Planner", href: "/dashboard/budget", icon: Wallet },
  { name: "EMI Calculator", href: "/dashboard/emi", icon: Calculator },
  { name: "AI Chat", href: "/dashboard/chat", icon: MessageCircle },
  { name: "Goals Tracker", href: "/dashboard/goals", icon: Target },
  { name: "Expense Tracker", href: "/dashboard/expenses", icon: Receipt },
  {
    name: "Investment Advisor",
    href: "/dashboard/investments",
    icon: TrendingUp,
  },
  { name: "Credit Score", href: "/dashboard/credit", icon: CreditCard },
  { name: "Tax Calculator", href: "/dashboard/tax", icon: FileText },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isDemoMode, loading } = useAuthContext();
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out successfully");
      router.push("/");
    } catch (error) {
      toast.error("Failed to sign out");
    }
  };

  return (
    <>
      <div className="h-screen flex  overflow-hidden bg-gray-50 ">
        {/* Mobile sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex z-40 md:hidden"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-gray-600 bg-opacity-75"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.div
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                className="relative flex-1 flex flex-col max-w-xs w-full bg-white"
              >
                <div className="absolute top-0 right-0 -mr-12 pt-2">
                  <button
                    className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                    onClick={() => setSidebarOpen(false)}
                  >
                    <X className="h-6 w-6 text-white" />
                  </button>
                </div>
                <SidebarContent />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Static sidebar for desktop */}
        <div className="hidden md:flex md:flex-shrink-0">
          <div className="flex flex-col w-64">
            <SidebarContent />
          </div>
        </div>

        {/* Main content */}
        <div className="flex flex-col w-0 flex-1 overflow-hidden ">
          {/* Top bar */}
          <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow">
            <button
              className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 md:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex-1 px-4 flex justify-between">
              <div className="flex-1 flex items-center">
                <h1 className="text-lg font-semibold text-gray-900">
                  {navigation?.find((item) => item?.href === pathname)?.name ||
                    "Dashboard"}
                </h1>
              </div>
              <div className="ml-4 flex items-center md:ml-6">
                {isDemoMode && (
                  <div className="mr-4 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    Demo Mode
                  </div>
                )}
                <div className="ml-3 relative">
                  <div className="flex items-center space-x-3">
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-medium text-gray-700">
                        {loading
                          ? "loading.."
                          : user?.displayName || "Demo User"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {loading
                          ? "loading.."
                          : isDemoMode
                            ? "Demo Account"
                            : user?.email}
                      </p>
                    </div>
                    <Avatar className="h-8 w-8">
                      {user?.photoURL && (
                        <AvatarImage src={user?.photoURL || ""} />
                      )}
                      <AvatarFallback>
                        {isDemoMode
                          ? "D"
                          : user?.displayName?.charAt(0) ||
                            user?.email?.charAt(0) ||
                            "U"}
                      </AvatarFallback>
                    </Avatar>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleSignOut}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Page content */}
          <main className="flex-1 relative overflow-y-auto focus:outline-none">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );

  function SidebarContent() {
    return (
      <>
        <div className="flex flex-col h-full bg-white border-r border-gray-200">
          {/* Logo */}
          <div className="flex items-center h-16 flex-shrink-0 px-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">
                AI Finance
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                  group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors
                  ${
                    isActive
                      ? "bg-blue-100 text-blue-700 border-r-2 border-blue-700"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }
                `}
                >
                  <item.icon
                    className={`
                    mr-3 h-5 w-5 flex-shrink-0
                    ${isActive ? "text-blue-500" : "text-gray-400 group-hover:text-gray-500"}
                  `}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User info for mobile */}
          <div className="flex-shrink-0 px-4 py-4 border-t border-gray-200 md:hidden">
            <div className="flex items-center">
              <Avatar className="h-8 w-8">
                {user?.photoURL && <AvatarImage src={user?.photoURL || ""} />}
                <AvatarFallback>
                  {isDemoMode
                    ? "D"
                    : user?.displayName?.charAt(0) ||
                      user?.email?.charAt(0) ||
                      "U"}
                </AvatarFallback>
              </Avatar>
              <div className="ml-3 flex-1 ">
                <p className="text-sm font-medium text-gray-700">
                  {user?.displayName || "Demo User"}
                </p>
                <p className="text-xs text-gray-500">
                  {isDemoMode ? "Demo Account" : user?.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
}
