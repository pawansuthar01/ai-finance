"use client";

import { motion } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  Target,
  Calculator,
  PieChart,
  MessageCircle,
  Award,
  IndianRupee,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { useAuthContext } from "@/lib/auth-context";
import {
  demoGoals as GoalsData,
  demoBudget as demoBudgetData,
  demoPortfolio as demoPortfolioData,
  demoCreditScore as demoCreditScoreData,
} from "@/lib/demo-data";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { db } from "@/lib/firebase";
import { Goal } from "../goals/goals-tracker";
import { BudgetData, initialBudgetData } from "../budget/budget-planner";
import { getGoals } from "@/lib/firebase_servis";

const quickActions = [
  {
    name: "Plan Budget",
    href: "/dashboard/budget",
    icon: Wallet,
    color: "bg-blue-500",
  },
  {
    name: "Calculate EMI",
    href: "/dashboard/emi",
    icon: Calculator,
    color: "bg-green-500",
  },
  {
    name: "Ask AI",
    href: "/dashboard/chat",
    icon: MessageCircle,
    color: "bg-purple-500",
  },
  {
    name: "Track Goals",
    href: "/dashboard/goals",
    icon: Target,
    color: "bg-orange-500",
  },
];

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export function DashboardOverview() {
  const { user, isDemoMode } = useAuthContext();
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState<any>(null);
  const [Portfolio, setPortfolio] = useState<any>(null);
  const [Budget, setBudget] = useState<BudgetData>(initialBudgetData);
  const [CreditScore, setCreditScore] = useState<any>(null);
  const [realData, setRealData] = useState<any>(null);
  useEffect(() => {
    if (!user?.uid || isDemoMode) {
      setLoading(false);

      setGoals(GoalsData);
      setBudget(initialBudgetData);
      setCreditScore(demoCreditScoreData);
      setPortfolio(demoPortfolioData);
      return;
    }

    async function fetchData() {
      if (!user?.uid) return;
      try {
        const budgetSnap = await getDoc(doc(db, "budgets", user.uid));
        const goalsSnap = await getGoals(user.uid);
        const portfolioSnap = await getDoc(doc(db, "portfolio", user.uid));
        const creditSnap = await getDoc(doc(db, "creditScores", user.uid));
        if (goalsSnap.success) {
          setGoals(goalsSnap.data ? goalsSnap.data : null);
        }

        setBudget(
          budgetSnap.exists()
            ? (budgetSnap.data() as BudgetData)
            : initialBudgetData
        );
        setCreditScore(creditSnap.exists() ? creditSnap.data() : null);
        setPortfolio(portfolioSnap.exists() ? portfolioSnap.data() : null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user, isDemoMode]);
  console.log(goals);
  const totalExpenses = useMemo(() => {
    return Object.values(Budget?.expenses).reduce(
      (sum, expense) => sum + expense,
      0
    );
  }, [Budget.expenses]);

  const remainingIncome = useMemo(() => {
    return Budget.income - totalExpenses;
  }, [Budget.income, totalExpenses]);

  const savingsRate = useMemo(() => {
    if (Budget.income === 0) return 0;
    return (remainingIncome / Budget.income) * 100;
  }, [Budget.income, remainingIncome]);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                Welcome back, {user?.displayName || "Friend"}! 👋
              </h1>
              <p className="text-blue-100 mb-4">
                {isDemoMode
                  ? "You're exploring our demo. All features are fully functional!"
                  : "Let's continue building your financial future together."}
              </p>
              <div className="flex space-x-3">
                <Button
                  asChild
                  className="bg-white text-blue-600 hover:bg-gray-100"
                >
                  <Link href="/dashboard/chat">Ask AI Advisor</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-blue-600"
                >
                  <Link href="/dashboard/budget">Plan Budget</Link>
                </Button>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="text-right">
                <div className="text-3xl font-bold">
                  {formatCurrency(Budget?.income)}
                </div>
                <div className="text-blue-100">Monthly Income</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: "Portfolio Value",
            value: formatCurrency(
              Portfolio?.totalValue ? Portfolio?.totalValue : 0
            ),
            change: `+${Portfolio?.returnPercentage}%`,
            icon: TrendingUp,
            color: "text-green-600",
            bgColor: "bg-green-50",
          },
          {
            title: "Monthly Budget",
            value: formatCurrency(Budget?.income ? Budget?.income : 0),
            change: "80% utilized",
            icon: Wallet,
            color: "text-blue-600",
            bgColor: "bg-blue-50",
          },
          {
            title: "Goals Progress",
            value: `${!Math.round((goals?.[0]?.current / goals?.[0]?.target) * 100) ? 0 : Math.round((goals?.[0]?.current / goals?.[0]?.target) * 100)}%`,
            change: "On track",
            icon: Target,
            color: "text-purple-600",
            bgColor: "bg-purple-50",
          },
          {
            title: "Credit Score",
            value: CreditScore?.score.toString() || "first check your score",
            change: CreditScore?.category,
            icon: Award,
            color: "text-orange-600",
            bgColor: "bg-orange-50",
          },
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                    <p className={`text-xs ${stat.color}`}>{stat.change}</p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Access your most used financial tools
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <Link key={action.name} href={action.href}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-4 rounded-lg border-2 border-gray-100 hover:border-blue-200 transition-colors cursor-pointer group"
                  >
                    <div
                      className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}
                    >
                      <action.icon className="h-5 w-5 text-white" />
                    </div>
                    <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                      {action.name}
                    </p>
                  </motion.div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Goals Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2 text-purple-600" />
                Financial Goals
              </CardTitle>
              <CardDescription>
                Track progress on your financial objectives
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {goals?.slice(0, 3).map((goal: Goal) => {
                  const progress = Math.round(
                    (goal.current / goal.target) * 100
                  );
                  return (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{goal.title}</span>
                        <span className="text-gray-500">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{formatCurrency(goal.current)}</span>
                        <span>{formatCurrency(goal.target)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Button asChild className="w-full mt-4" variant="outline">
                <Link href="/dashboard/goals">View All Goals</Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="h-5 w-5 mr-2 text-blue-600" />
                Budget Summary
              </CardTitle>
              <CardDescription>This months spending overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <div>
                    <p className="font-medium text-green-800">Needs</p>
                    <p className="text-sm text-green-600">50% of income</p>
                  </div>
                  <p className="text-lg font-bold text-green-800">
                    {Budget?.expenses ? formatCurrency(totalExpenses) : 0}
                  </p>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                  <div>
                    <p className="font-medium text-yellow-800">Wants</p>
                    <p className="text-sm text-yellow-600">25% of income</p>
                  </div>
                  <p className="text-lg font-bold text-yellow-800">
                    {Budget?.expenses ? formatCurrency(remainingIncome) : 0}
                  </p>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-medium text-blue-800">Savings</p>
                    <p className="text-sm text-blue-600">25% of income</p>
                  </div>
                  <p className="text-lg font-bold text-blue-800">
                    {Budget?.expenses ? formatCurrency(savingsRate) : 0}
                  </p>
                </div>
              </div>
              <Button asChild className="w-full mt-4" variant="outline">
                <Link href="/dashboard/budget">Detailed Budget</Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>AI Recommendations</CardTitle>
            <CardDescription>
              Personalized suggestions for your financial health
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <p className="font-medium text-blue-900">
                  Emergency Fund Priority
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  Consider increasing your emergency fund to 6 months of
                  expenses. Youre currently at 3.5 months.
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                <p className="font-medium text-green-900">
                  Tax Saving Opportunity
                </p>
                <p className="text-sm text-green-700 mt-1">
                  You can save ₹46,800 in taxes by maximizing your 80C
                  investments this year.
                </p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                <p className="font-medium text-purple-900">
                  Investment Rebalancing
                </p>
                <p className="text-sm text-purple-700 mt-1">
                  Your equity allocation is 62%. Consider rebalancing to 70% for
                  your age and risk profile.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
