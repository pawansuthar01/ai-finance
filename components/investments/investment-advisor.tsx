"use client";

import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  Shield,
  Zap,
  DollarSign,
  Target,
  PieChart,
  BarChart3,
  Lightbulb,
} from "lucide-react";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import { demoPortfolio } from "@/lib/demo-data";
import { calculateSIP } from "@/lib/financial-calculations";
import { generateFinancialAdvice } from "@/lib/openai";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toast } from "sonner";

interface RiskProfile {
  score: number;
  category: "Conservative" | "Moderate" | "Aggressive";
  description: string;
}

interface InvestmentRecommendation {
  type: string;
  allocation: number;
  expectedReturn: number;
  risk: "Low" | "Medium" | "High";
  description: string;
  examples: string[];
}

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export function InvestmentAdvisor() {
  const [age, setAge] = useState(28);
  const [monthlyInvestment, setMonthlyInvestment] = useState(25000);
  const [riskTolerance, setRiskTolerance] = useState("moderate");
  const [investmentGoal, setInvestmentGoal] = useState("wealth_building");
  const [timeHorizon, setTimeHorizon] = useState(10);
  const [currentInvestments, setCurrentInvestments] = useState(
    demoPortfolio.totalInvested
  );

  const [riskProfile, setRiskProfile] = useState<RiskProfile | null>(null);
  const [recommendations, setRecommendations] = useState<
    InvestmentRecommendation[]
  >([]);
  const [aiAdvice, setAiAdvice] = useState<any>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateRiskProfile = () => {
    let score = 0;

    // Age factor (younger = more risk tolerance)
    if (age < 30) score += 3;
    else if (age < 40) score += 2;
    else if (age < 50) score += 1;

    // Risk tolerance
    if (riskTolerance === "conservative") score += 1;
    else if (riskTolerance === "moderate") score += 2;
    else if (riskTolerance === "aggressive") score += 3;

    // Time horizon
    if (timeHorizon > 15) score += 3;
    else if (timeHorizon > 10) score += 2;
    else if (timeHorizon > 5) score += 1;

    // Investment goal
    if (investmentGoal === "retirement") score += 3;
    else if (investmentGoal === "wealth_building") score += 2;
    else score += 1;

    let category: "Conservative" | "Moderate" | "Aggressive";
    let description: string;

    if (score <= 4) {
      category = "Conservative";
      description =
        "You prefer stability and capital preservation over high returns. Focus on debt instruments and low-risk investments.";
    } else if (score <= 8) {
      category = "Moderate";
      description =
        "You seek a balance between growth and stability. A diversified portfolio with both equity and debt works well.";
    } else {
      category = "Aggressive";
      description =
        "You have high risk tolerance and seek maximum growth. Focus on equity investments and growth assets.";
    }

    const profile: RiskProfile = { score, category, description };
    setRiskProfile(profile);
    generateRecommendations(profile);
  };

  const generateRecommendations = (profile: RiskProfile) => {
    let recommendations: InvestmentRecommendation[] = [];

    if (profile.category === "Conservative") {
      recommendations = [
        {
          type: "Fixed Deposits",
          allocation: 40,
          expectedReturn: 6.5,
          risk: "Low",
          description: "Safe, guaranteed returns with capital protection",
          examples: ["Bank FDs", "Corporate FDs", "Tax-saving FDs"],
        },
        {
          type: "Debt Mutual Funds",
          allocation: 30,
          expectedReturn: 7.5,
          risk: "Low",
          description: "Better returns than FDs with moderate liquidity",
          examples: [
            "Liquid Funds",
            "Short Duration Funds",
            "Corporate Bond Funds",
          ],
        },
        {
          type: "Equity Mutual Funds",
          allocation: 20,
          expectedReturn: 12,
          risk: "Medium",
          description: "Long-term wealth creation with professional management",
          examples: ["Large Cap Funds", "Index Funds", "Bluechip Funds"],
        },
        {
          type: "Gold",
          allocation: 10,
          expectedReturn: 8,
          risk: "Medium",
          description: "Hedge against inflation and currency devaluation",
          examples: ["Gold ETF", "Digital Gold", "Gold Mutual Funds"],
        },
      ];
    } else if (profile.category === "Moderate") {
      recommendations = [
        {
          type: "Equity Mutual Funds",
          allocation: 60,
          expectedReturn: 12,
          risk: "Medium",
          description: "Primary growth driver with diversified exposure",
          examples: ["Large Cap", "Mid Cap", "Flexicap Funds"],
        },
        {
          type: "Debt Mutual Funds",
          allocation: 25,
          expectedReturn: 7.5,
          risk: "Low",
          description: "Stability and regular income component",
          examples: ["Dynamic Bond", "Corporate Bond", "Hybrid Funds"],
        },
        {
          type: "Gold",
          allocation: 10,
          expectedReturn: 8,
          risk: "Medium",
          description: "Portfolio diversification and inflation hedge",
          examples: ["Gold ETF", "Gold Mutual Funds"],
        },
        {
          type: "International Funds",
          allocation: 5,
          expectedReturn: 10,
          risk: "High",
          description: "Global diversification and currency exposure",
          examples: ["US Index Funds", "Global Equity Funds"],
        },
      ];
    } else {
      recommendations = [
        {
          type: "Equity Mutual Funds",
          allocation: 70,
          expectedReturn: 14,
          risk: "High",
          description: "Maximum growth potential through equity exposure",
          examples: ["Mid Cap", "Small Cap", "Sectoral Funds", "Multi Cap"],
        },
        {
          type: "Direct Equity",
          allocation: 15,
          expectedReturn: 15,
          risk: "High",
          description: "Direct stock investments for experienced investors",
          examples: ["Blue Chip Stocks", "Growth Stocks", "Dividend Stocks"],
        },
        {
          type: "Debt Instruments",
          allocation: 10,
          expectedReturn: 7.5,
          risk: "Low",
          description: "Minimal debt allocation for emergency needs",
          examples: ["Liquid Funds", "Ultra Short Funds"],
        },
        {
          type: "Alternative Investments",
          allocation: 5,
          expectedReturn: 12,
          risk: "High",
          description: "REIT, commodity, and other alternative assets",
          examples: ["REITs", "Commodity Funds", "Gold ETF"],
        },
      ];
    }

    setRecommendations(recommendations);
  };

  const getPortfolioProjection = () => {
    const totalAllocation = recommendations.reduce(
      (sum, rec) => sum + rec.allocation,
      0
    );
    const weightedReturn = recommendations.reduce(
      (sum, rec) =>
        sum + (rec.expectedReturn * rec.allocation) / totalAllocation,
      0
    );

    return calculateSIP(monthlyInvestment, weightedReturn, timeHorizon);
  };

  const generateAIAdvice = async () => {
    setIsLoadingAdvice(true);
    try {
      const prompt = `I'm ${age} years old with ${riskTolerance} risk tolerance. I can invest ₹${monthlyInvestment} monthly for ${timeHorizon} years. My goal is ${investmentGoal}. I currently have ₹${currentInvestments} invested. Provide personalized investment advice.`;

      const response = await generateFinancialAdvice(prompt);
      const parsedAdvice = JSON.parse(response);
      setAiAdvice(parsedAdvice);
      toast.success("AI advice generated successfully!");
    } catch (error) {
      console.error("Error generating AI advice:", error);
      toast.error("Failed to generate AI advice. Please try again.");
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  const portfolioData = recommendations.map((rec) => ({
    name: rec.type,
    value: (rec.allocation / 100) * monthlyInvestment,
    allocation: rec.allocation,
    color: COLORS[recommendations.indexOf(rec) % COLORS.length],
  }));

  const projectionData = getPortfolioProjection();

  return (
    <div className="space-y-6">
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Risk Profile</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
          <TabsTrigger value="advice">AI Advice</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Investment Profile Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="h-5 w-5 mr-2 text-blue-600" />
                    Investment Profile
                  </CardTitle>
                  <CardDescription>
                    Help us understand your investment preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="age">Age</Label>
                      <Input
                        id="age"
                        type="number"
                        value={age}
                        onChange={(e) => setAge(parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="monthly">Monthly Investment (₹)</Label>
                      <Input
                        id="monthly"
                        type="number"
                        value={monthlyInvestment}
                        onChange={(e) =>
                          setMonthlyInvestment(parseInt(e.target.value) || 0)
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="risk">Risk Tolerance</Label>
                    <Select
                      onValueChange={setRiskTolerance}
                      value={riskTolerance}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conservative">
                          Conservative - Safety First
                        </SelectItem>
                        <SelectItem value="moderate">
                          Moderate - Balanced Approach
                        </SelectItem>
                        <SelectItem value="aggressive">
                          Aggressive - Maximum Growth
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="goal">Investment Goal</Label>
                    <Select
                      onValueChange={setInvestmentGoal}
                      value={investmentGoal}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="emergency">
                          Emergency Fund
                        </SelectItem>
                        <SelectItem value="short_term">
                          Short Term Goals
                        </SelectItem>
                        <SelectItem value="wealth_building">
                          Wealth Building
                        </SelectItem>
                        <SelectItem value="retirement">
                          Retirement Planning
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="horizon">Time Horizon (years)</Label>
                      <Input
                        id="horizon"
                        type="number"
                        value={timeHorizon}
                        onChange={(e) =>
                          setTimeHorizon(parseInt(e.target.value) || 0)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="current">Current Investments (₹)</Label>
                      <Input
                        id="current"
                        type="number"
                        value={currentInvestments}
                        onChange={(e) =>
                          setCurrentInvestments(parseInt(e.target.value) || 0)
                        }
                      />
                    </div>
                  </div>

                  <Button onClick={calculateRiskProfile} className="w-full">
                    Calculate Risk Profile
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Risk Profile Results */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="h-5 w-5 mr-2 text-green-600" />
                    Your Risk Profile
                  </CardTitle>
                  <CardDescription>
                    Based on your inputs and preferences
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {riskProfile ? (
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900 mb-2">
                          {riskProfile.category}
                        </div>
                        <Badge variant="outline" className="text-lg px-4 py-1">
                          Score: {riskProfile.score}/12
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Risk Score</span>
                          <span>{riskProfile.score}/12</span>
                        </div>
                        <Progress
                          value={(riskProfile.score / 12) * 100}
                          className="h-3"
                        />
                      </div>

                      <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">
                          {riskProfile.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-medium text-gray-900">
                            Investment Style
                          </p>
                          <p className="text-gray-600">
                            {riskProfile.category}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            Recommended Equity
                          </p>
                          <p className="text-gray-600">
                            {riskProfile.category === "Conservative"
                              ? "20-30%"
                              : riskProfile.category === "Moderate"
                                ? "60-70%"
                                : "70-85%"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">
                        Complete the form to see your risk profile
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          {recommendations.length > 0 ? (
            <>
              {/* Portfolio Allocation */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Recommended Portfolio Allocation</CardTitle>
                    <CardDescription>
                      Based on your {riskProfile?.category.toLowerCase()} risk
                      profile
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Pie Chart */}
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                              data={portfolioData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, allocation }) =>
                                `${name} ${allocation}%`
                              }
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {portfolioData.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={entry.color}
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value) =>
                                formatCurrency(value as number)
                              }
                            />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Allocation List */}
                      <div className="space-y-4">
                        {recommendations.map((rec, index) => (
                          <div key={rec.type} className="p-4 border rounded-lg">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h3 className="font-semibold">{rec.type}</h3>
                                <p className="text-sm text-gray-600">
                                  {rec.description}
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold">
                                  {rec.allocation}%
                                </div>
                                <Badge
                                  variant={
                                    rec.risk === "Low"
                                      ? "secondary"
                                      : rec.risk === "Medium"
                                        ? "default"
                                        : "destructive"
                                  }
                                >
                                  {rec.risk} Risk
                                </Badge>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm mt-3">
                              <div>
                                <span className="text-gray-600">
                                  Expected Return:
                                </span>
                                <span className="font-medium ml-1">
                                  {rec.expectedReturn}%
                                </span>
                              </div>
                              <div>
                                <span className="text-gray-600">Monthly:</span>
                                <span className="font-medium ml-1">
                                  {formatCurrency(
                                    (rec.allocation / 100) * monthlyInvestment
                                  )}
                                </span>
                              </div>
                            </div>
                            <div className="mt-2">
                              <p className="text-xs text-gray-500">
                                Examples: {rec.examples.join(", ")}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No recommendations yet
              </h3>
              <p className="text-gray-600 mb-4">
                Complete your risk profile assessment first
              </p>
              <Button
                onClick={() =>
                  (
                    document.querySelector('[value="profile"]') as HTMLElement
                  )?.click()
                }
              >
                Go to Risk Profile
              </Button>
            </motion.div>
          )}
        </TabsContent>

        <TabsContent value="portfolio" className="space-y-6">
          {recommendations.length > 0 && (
            <>
              {/* Portfolio Projection */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center">
                        <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-gray-900">
                          {formatCurrency(projectionData.totalInvestment)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Total Investment
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {formatCurrency(monthlyInvestment)}/month ×{" "}
                          {timeHorizon} years
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center">
                        <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-gray-900">
                          {formatCurrency(projectionData.maturityValue)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Projected Value
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          After {timeHorizon} years
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center">
                        <Zap className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-gray-900">
                          {formatCurrency(projectionData.totalReturns)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Total Returns
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {(
                            (projectionData.totalReturns /
                              projectionData.totalInvestment) *
                            100
                          ).toFixed(1)}
                          % gain
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Current Portfolio vs Recommended */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Portfolio Comparison</CardTitle>
                    <CardDescription>
                      Current vs Recommended allocation
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Current Portfolio */}
                      <div>
                        <h3 className="font-semibold mb-4">
                          Current Portfolio
                        </h3>
                        <div className="space-y-3">
                          {demoPortfolio.investments.map(
                            (investment, index) => (
                              <div
                                key={investment.name}
                                className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                              >
                                <div>
                                  <div className="font-medium">
                                    {investment.name}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    {investment.allocation}% allocation
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-semibold">
                                    {formatCurrency(investment.value)}
                                  </div>
                                  <div
                                    className={`text-sm ${investment.returns >= 0 ? "text-green-600" : "text-red-600"}`}
                                  >
                                    {investment.returns >= 0 ? "+" : ""}
                                    {investment.returns}%
                                  </div>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>

                      {/* Recommended Changes */}
                      <div>
                        <h3 className="font-semibold mb-4">
                          Recommended Changes
                        </h3>
                        <div className="space-y-3">
                          {recommendations.map((rec, index) => (
                            <div
                              key={rec.type}
                              className="flex justify-between items-center p-3 bg-blue-50 rounded-lg"
                            >
                              <div>
                                <div className="font-medium">{rec.type}</div>
                                <div className="text-sm text-gray-600">
                                  {rec.allocation}% allocation
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-semibold">
                                  {formatCurrency(
                                    (rec.allocation / 100) *
                                      monthlyInvestment *
                                      12
                                  )}
                                </div>
                                <div className="text-sm text-blue-600">
                                  {rec.expectedReturn}% expected
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          )}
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
                  AI Investment Advice
                </CardTitle>
                <CardDescription>
                  Personalized recommendations based on your profile and goals
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!aiAdvice && !isLoadingAdvice && (
                  <div className="text-center py-8">
                    <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">
                      Get personalized investment advice from our AI advisor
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
                      Analyzing your investment profile and generating advice...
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
                        {aiAdvice.actionPoints.map(
                          (point: string, index: number) => (
                            <li key={index} className="flex items-start">
                              <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-800 rounded-full text-sm flex items-center justify-center mr-3 mt-0.5">
                                {index + 1}
                              </span>
                              <span className="text-gray-700">{point}</span>
                            </li>
                          )
                        )}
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

                    <div className="flex space-x-4">
                      <Button onClick={generateAIAdvice} variant="outline">
                        Refresh Advice
                      </Button>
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
