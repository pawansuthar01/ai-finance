"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { Lightbulb, Download, Target, TrendingUp } from "lucide-react";
import { generateFinancialAdvice } from "@/lib/openai";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toast } from "sonner";
import { useAuthContext } from "@/lib/auth-context";
import { createBudget, getBudget, updateBudget } from "@/lib/firebase_servis";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { MyPieChart } from "../MyPieChart";
import { MyBarChart } from "../MyBarChart";

// --- Interfaces and Constants moved outside the component ---

export interface BudgetData {
  income: number;
  expenses: {
    housing: number;
    food: number;
    transportation: number;
    utilities: number;
    insurance: number;
    entertainment: number;
    shopping: number;
    healthcare: number;
    education: number;
    other: number;
  };
}

interface AIAdvice {
  summary: string;
  actionPoints: string[];
  disclaimer: string;
}

const expenseCategories = [
  { key: "housing", label: "Housing & Rent", icon: "🏠" },
  { key: "food", label: "Food & Groceries", icon: "🍽️" },
  { key: "transportation", label: "Transportation", icon: "🚗" },
  { key: "utilities", label: "Utilities", icon: "💡" },
  { key: "insurance", label: "Insurance", icon: "🛡️" },
  { key: "entertainment", label: "Entertainment", icon: "🎬" },
  { key: "shopping", label: "Shopping", icon: "🛍️" },
  { key: "healthcare", label: "Healthcare", icon: "🏥" },
  { key: "education", label: "Education", icon: "📚" },
  { key: "other", label: "Other", icon: "💼" },
];
export const initialBudgetData: BudgetData = {
  income: 0,
  expenses: {
    housing: 0,
    food: 0,
    transportation: 0,
    utilities: 0,
    insurance: 0,
    entertainment: 0,
    shopping: 0,
    healthcare: 0,
    education: 0,
    other: 0,
  },
};

const demoBudgetData: BudgetData = {
  income: 80000,
  expenses: {
    housing: 25000,
    food: 12000,
    transportation: 8000,
    utilities: 3000,
    insurance: 2500,
    entertainment: 5000,
    shopping: 8000,
    healthcare: 2000,
    education: 1000,
    other: 3000,
  },
};

function getRecommendedPercentage(category: string): number {
  const recommendations: { [key: string]: number } = {
    housing: 0.3,
    food: 0.15,
    transportation: 0.1,
    utilities: 0.05,
    insurance: 0.05,
    entertainment: 0.05,
    shopping: 0.1,
    healthcare: 0.03,
    education: 0.02,
    other: 0.05,
  };
  return recommendations[category] || 0.05;
}

// --- Component Definition ---

export function BudgetPlanner() {
  const { user, isDemoMode } = useAuthContext();
  const router = useRouter();
  const [budgetData, setBudgetData] = useState<BudgetData>(initialBudgetData);
  const [aiAdvice, setAiAdvice] = useState<AIAdvice | null>(null);
  const [isLoadingBudget, setIsLoadingBudget] = useState(false);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [activeTab, setActiveTab] = useState("planner");
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // --- Debounced Saving Logic ---
  const fetchBudget = async () => {
    if (!user) return;
    setIsLoadingBudget(true);
    try {
      let budget = await getBudget(user.uid);
      if (!budget) {
        budget = await createBudget(user.uid, initialBudgetData);
      }
      setBudgetData(budget);
    } catch (err) {
      toast.error("Failed to load budget from Firebase.");
      setBudgetData(initialBudgetData);
    } finally {
      setIsLoadingBudget(false);
    }
  };

  useEffect(() => {
    if (isLoadingBudget) return;

    if (isDemoMode) {
      localStorage.setItem("demoBudgetData", JSON.stringify(budgetData));
    } else if (user) {
      fetchBudget();
    }
  }, [user, isDemoMode]);

  // --- Memoized Calculations ---
  const totalExpenses = useMemo(() => {
    return Object.values(budgetData.expenses).reduce(
      (sum, expense) => sum + expense,
      0
    );
  }, [budgetData.expenses]);

  const remainingIncome = useMemo(() => {
    return budgetData.income - totalExpenses;
  }, [budgetData.income, totalExpenses]);

  const savingsRate = useMemo(() => {
    if (budgetData.income === 0) return 0;
    return (remainingIncome / budgetData.income) * 100;
  }, [budgetData.income, remainingIncome]);

  const pieData = useMemo(() => {
    return [
      ...expenseCategories.map((category, idx) => ({
        name: category.label,
        value:
          budgetData.expenses[
            category.key as keyof typeof budgetData.expenses
          ] || 0,
        color: [
          "#EF4444",
          "#F59E0B",
          "#10B981",
          "#3B82F6",
          "#8B5CF6",
          "#EC4899",
          "#14B8A6",
          "#6366F1",
          "#F43F5E",
          "#22C55E",
        ][idx % 10],
      })),
      {
        name: "Savings",
        value: remainingIncome >= 0 ? remainingIncome : 0,
        color: "#06B6D4",
      },
    ];
  }, [budgetData.expenses, remainingIncome]);
  const expenseData = useMemo(() => {
    return pieData.filter((item) => item.name !== "Savings");
  }, [pieData]);
  console.log("3️⃣ Final Data for Chart:", expenseData);

  const barData = useMemo(() => {
    return expenseCategories.map((category) => ({
      category: category.label,
      amount:
        budgetData.expenses[category.key as keyof typeof budgetData.expenses],
      recommended: Math.round(
        budgetData.income * getRecommendedPercentage(category.key)
      ),
    }));
  }, [budgetData.income, budgetData.expenses]);

  // --- Event Handlers ---
  const handleInputChange = (field: string, value: string) => {
    let numValue = parseFloat(value) || 0;
    if (numValue > 999999999999) {
      numValue = 999999999999;
    }
    setBudgetData((prev) =>
      field === "income"
        ? { ...prev, income: numValue }
        : { ...prev, expenses: { ...prev.expenses, [field]: numValue } }
    );

    if (!user) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        const budgetRef = doc(db, "budgets", user.uid);

        // ⚡ Yaha ham latest state ka snapshot le rahe hain
        setBudgetData((latest) => {
          setDoc(budgetRef, latest, { merge: true })
            .then(() => console.log("✅ Budget saved:", latest))
            .catch((err) => console.error("❌ Failed:", err));
          return latest;
        });
        console.log("✅ Budget updated in Firestore");
      } catch (err) {
        console.error("❌ Failed to update budget:", err);
      }
    }, 1500);
  };

  // --- New Handlers ---
  const exportBudget = () => {
    const dataStr = JSON.stringify(budgetData, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "budget-data.json";
    a.click();
    URL.revokeObjectURL(url);

    toast.success("✅ Budget exported successfully!");
  };

  const setGoals = () => {
    router.push("/dashboard/goals");
  };

  const generateAIAdvice = async () => {
    setIsLoadingAdvice(true);
    try {
      const prompt = `I have a monthly income of ₹${budgetData.income.toLocaleString("en-IN")} and my expenses are: Housing: ₹${budgetData.expenses.housing.toLocaleString("en-IN")}, Food: ₹${budgetData.expenses.food.toLocaleString("en-IN")}, Transportation: ₹${budgetData.expenses.transportation.toLocaleString("en-IN")}, and other expenses totaling ₹${totalExpenses.toLocaleString("en-IN")}. My current savings rate is ${savingsRate.toFixed(1)}%. Please provide personalized budget advice.`;
      console.log("AI Prompt:", prompt);
      const response = await generateFinancialAdvice(prompt);

      let parsedAdvice: AIAdvice;
      try {
        parsedAdvice = JSON.parse(response);
      } catch {
        parsedAdvice = {
          summary: response,
          actionPoints: [],
          disclaimer: "AI advice could not be fully parsed.",
        };
      }
      setAiAdvice(parsedAdvice);
      setActiveTab("advice");
      toast.success("AI advice generated successfully!");
    } catch (error) {
      toast.error("Failed to generate AI advice. Please try again.");
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  // --- Render Logic ---
  if (isLoadingBudget) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="planner">Budget Planner</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="advice">AI Advice</TabsTrigger>
        </TabsList>

        <TabsContent value="planner" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Budget Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Budget Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-600 mb-1">
                      Monthly Income
                    </div>
                    <div className="text-2xl font-bold text-blue-900">
                      ₹{budgetData.income.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="text-sm text-red-600 mb-1">
                      Total Expenses
                    </div>
                    <div className="text-2xl font-bold text-red-900">
                      ₹{totalExpenses.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div
                    className={`p-4 rounded-lg ${remainingIncome >= 0 ? "bg-green-50" : "bg-red-50"}`}
                  >
                    <div
                      className={`text-sm mb-1 ${remainingIncome >= 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {remainingIncome >= 0
                        ? "Available for Savings"
                        : "Budget Deficit"}
                    </div>
                    <div
                      className={`text-2xl font-bold ${remainingIncome >= 0 ? "text-green-900" : "text-red-900"}`}
                    >
                      ₹{Math.abs(remainingIncome).toLocaleString("en-IN")}
                    </div>
                    <div
                      className={`text-sm ${remainingIncome >= 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      Savings Rate: {savingsRate.toFixed(1)}%
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Income Input */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Income</CardTitle>
                  <CardDescription>
                    Enter your total monthly income
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label htmlFor="income">Income (₹)</Label>
                    <Input
                      id="income"
                      type="number"
                      value={budgetData.income}
                      onChange={(e) =>
                        handleInputChange("income", e.target.value)
                      }
                      placeholder="Enter monthly income"
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Get AI Advice */}

                  <Button
                    onClick={generateAIAdvice}
                    disabled={isLoadingAdvice}
                    className="w-full"
                  >
                    {isLoadingAdvice ? (
                      <LoadingSpinner size="sm" className="mr-2" />
                    ) : (
                      <Lightbulb className="h-4 w-4 mr-2" />
                    )}
                    Get AI Advice
                  </Button>

                  {/* Export Budget */}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={exportBudget}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Budget
                  </Button>

                  {/* Set Goals */}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setGoals()}
                  >
                    <Target className="h-4 w-4 mr-2" />
                    Set Goals
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Expense Categories */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Monthly Expenses</CardTitle>
                <CardDescription>
                  Break down your monthly expenses by category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {expenseCategories.map((category, index) => (
                    <div key={category.key} className="space-y-2">
                      <Label
                        htmlFor={category.key}
                        className="flex items-center"
                      >
                        <span className="mr-2">{category.icon}</span>
                        {category.label}
                      </Label>
                      <Input
                        id={category.key}
                        type="number"
                        value={
                          budgetData.expenses[
                            category.key as keyof typeof budgetData.expenses
                          ]
                        }
                        onChange={(e) =>
                          handleInputChange(category.key, e.target.value)
                        }
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Expense Distribution</CardTitle>
                  <CardDescription>
                    Visual breakdown of your spending
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-[300px] relative">
                    {" "}
                    {/* Added relative position */}
                    {expenseData.length > 0 ? (
                      <MyPieChart chartData={expenseData} />
                    ) : (
                      <div className="flex items-center justify-center h-full text-center text-gray-500">
                        <p>Enter expenses to see the new chart.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            {/* Bar Chart */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Actual vs Recommended</CardTitle>
                  <CardDescription>
                    Compare your spending with recommended amounts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80 relative">
                    <MyBarChart chartData={barData} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Budget Health Score */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Budget Health Analysis</CardTitle>
                <CardDescription>
                  Key metrics about your financial health
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-900">
                      {savingsRate.toFixed(1)}%
                    </div>
                    <div className="text-sm text-blue-600">Savings Rate</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {savingsRate >= 20
                        ? "Excellent!"
                        : savingsRate >= 10
                          ? "Good"
                          : "Needs Improvement"}
                    </div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-900">
                      {(
                        (budgetData.expenses.housing / budgetData.income) *
                        100
                      ).toFixed(1)}
                      %
                    </div>
                    <div className="text-sm text-green-600">Housing Ratio</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {(budgetData.expenses.housing / budgetData.income) *
                        100 <=
                      30
                        ? "Within Limit"
                        : "Above Recommended"}
                    </div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <Lightbulb className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-900">
                      {remainingIncome >= 0 ? "Healthy" : "Deficit"}
                    </div>
                    <div className="text-sm text-purple-600">Budget Status</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {remainingIncome >= 0
                        ? "You're living within means"
                        : "Need to reduce expenses"}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="advice" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lightbulb className="h-5 w-5 mr-2 text-yellow-500" />
                  AI Financial Advice
                </CardTitle>
                <CardDescription>
                  Personalized recommendations based on your budget analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-4 mb-2">
                  <Button onClick={generateAIAdvice} variant="outline">
                    Refresh Advice
                  </Button>
                  <Button
                    onClick={() =>
                      toast.info("🔥 save Advice function is coming soon...")
                    }
                    variant="outline"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Save Advice
                  </Button>
                </div>
                {!aiAdvice && !isLoadingAdvice && (
                  <div className="text-center py-8">
                    <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">
                      Get personalized budget advice from our AI advisor
                    </p>
                    <Button onClick={generateAIAdvice}>
                      Generate AI Advice
                    </Button>
                  </div>
                )}

                {isLoadingAdvice && (
                  <div className="text-center py-8">
                    <LoadingSpinner className="mx-auto mb-4" />
                    <p className="text-gray-500">
                      Analyzing your budget and generating personalized
                      advice...
                    </p>
                  </div>
                )}

                {aiAdvice && (
                  <div className="space-y-6">
                    <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                      <h3 className="font-semibold text-blue-900 mb-2">
                        Summary
                      </h3>
                      <p className="text-blue-800">{aiAdvice.summary}</p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">
                        Action Points
                      </h3>
                      <ul className="space-y-2">
                        {aiAdvice?.actionPoints.length > 0 &&
                          aiAdvice?.actionPoints?.map((point, index) => (
                            <li key={index} className="flex items-start">
                              <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-800 rounded-full text-sm flex items-center justify-center mr-3 mt-0.5">
                                {index + 1}
                              </span>
                              <span className="text-gray-700">{point}</span>
                            </li>
                          ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                      <h3 className="font-semibold text-yellow-900 mb-2">
                        Disclaimer
                      </h3>
                      <p className="text-yellow-800 text-sm">
                        {aiAdvice.disclaimer}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
