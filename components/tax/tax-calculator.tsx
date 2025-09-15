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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calculator,
  FileText,
  TrendingDown,
  Lightbulb,
  Download,
  PieChart,
} from "lucide-react";
import { calculateTax, TaxCalculation } from "@/lib/financial-calculations";
import { generateFinancialAdvice } from "@/lib/openai";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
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
} from "recharts";
import { toast } from "sonner";

interface TaxDeductions {
  section80C: number;
  section80D: number;
  hra: number;
  nps: number;
  section80G: number;
  homeLoanInterest: number;
}

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export function TaxCalculator() {
  const [income, setIncome] = useState(1200000);
  const [regime, setRegime] = useState<"old" | "new">("new");
  const [deductions, setDeductions] = useState<TaxDeductions>({
    section80C: 150000,
    section80D: 25000,
    hra: 120000,
    nps: 50000,
    section80G: 0,
    homeLoanInterest: 200000,
  });

  const [taxCalculation, setTaxCalculation] = useState<TaxCalculation | null>(
    null
  );
  const [aiAdvice, setAiAdvice] = useState<any>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateTaxes = () => {
    const effectiveDeductions =
      regime === "old"
        ? deductions
        : {
            section80C: 0,
            section80D: 0,
            hra: 0,
            nps: 0,
            section80G: 0,
            homeLoanInterest: 0,
          };

    const calculation = calculateTax(income, effectiveDeductions);
    setTaxCalculation(calculation);
  };

  const generateAIAdvice = async () => {
    setIsLoadingAdvice(true);
    try {
      const prompt = `I have an annual income of ₹${income.toLocaleString("en-IN")}. I'm considering ${regime} tax regime. My current deductions are: 80C: ₹${deductions.section80C}, 80D: ₹${deductions.section80D}, HRA: ₹${deductions.hra}. My calculated tax is ₹${taxCalculation?.totalTax}. Please provide tax optimization advice.`;

      const response = await generateFinancialAdvice(prompt);
      const parsedAdvice = JSON.parse(response);
      setAiAdvice(parsedAdvice);
      toast.success("Tax advice generated successfully!");
    } catch (error) {
      console.error("Error generating tax advice:", error);
      toast.error("Failed to generate tax advice. Please try again.");
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  const handleDeductionChange = (key: keyof TaxDeductions, value: string) => {
    setDeductions((prev) => ({
      ...prev,
      [key]: parseFloat(value) || 0,
    }));
  };

  const taxSlabData =
    taxCalculation?.breakdown.map((slab, index) => ({
      slab: slab.slab,
      rate: slab.rate,
      tax: slab.tax,
      color: COLORS[index % COLORS.length],
    })) || [];

  const savingsComparison = [
    {
      regime: "Old Regime",
      tax: calculateTax(income, deductions).totalTax,
      savings: calculateTax(income, deductions).deductions.total,
    },
    {
      regime: "New Regime",
      tax: calculateTax(income, { section80C: 0, section80D: 0, hra: 0 })
        .totalTax,
      savings: 0,
    },
  ];

  const pieData = taxCalculation
    ? [
        { name: "Tax Paid", value: taxCalculation.totalTax, color: "#EF4444" },
        {
          name: "Net Income",
          value: taxCalculation.netIncome,
          color: "#10B981",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <Tabs defaultValue="calculator" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="calculator">Tax Calculator</TabsTrigger>
          <TabsTrigger value="comparison">Regime Comparison</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="advice">AI Advice</TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Input Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calculator className="h-5 w-5 mr-2 text-blue-600" />
                    Income Details
                  </CardTitle>
                  <CardDescription>
                    Enter your annual income and choose tax regime
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="income">Annual Income (₹)</Label>
                    <Input
                      id="income"
                      type="number"
                      value={income}
                      onChange={(e) =>
                        setIncome(parseFloat(e.target.value) || 0)
                      }
                      placeholder="1200000"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="regime">Tax Regime</Label>
                    <Select
                      value={regime}
                      onValueChange={(value: "old" | "new") => setRegime(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">
                          New Tax Regime (Default)
                        </SelectItem>
                        <SelectItem value="old">
                          Old Tax Regime (With Deductions)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {regime === "old" && (
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900">
                        Deductions (Optional)
                      </h4>
                      <div className="space-y-2">
                        <Label htmlFor="section80C">Section 80C (₹)</Label>
                        <Input
                          id="section80C"
                          type="number"
                          value={deductions.section80C}
                          onChange={(e) =>
                            handleDeductionChange("section80C", e.target.value)
                          }
                          placeholder="150000"
                        />
                        <p className="text-xs text-gray-500">
                          EPF, PPF, ELSS, Insurance (Max: ₹1.5L)
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="section80D">Section 80D (₹)</Label>
                        <Input
                          id="section80D"
                          type="number"
                          value={deductions.section80D}
                          onChange={(e) =>
                            handleDeductionChange("section80D", e.target.value)
                          }
                          placeholder="25000"
                        />
                        <p className="text-xs text-gray-500">
                          Health Insurance Premium (Max: ₹25K)
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="hra">HRA Exemption (₹)</Label>
                        <Input
                          id="hra"
                          type="number"
                          value={deductions.hra}
                          onChange={(e) =>
                            handleDeductionChange("hra", e.target.value)
                          }
                          placeholder="120000"
                        />
                      </div>
                    </div>
                  )}

                  <Button onClick={calculateTaxes} className="w-full">
                    Calculate Tax
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Tax Results */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-2"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Tax Calculation Results</CardTitle>
                  <CardDescription>
                    Based on {regime === "old" ? "Old" : "New"} Tax Regime for
                    FY 2023-24
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {taxCalculation ? (
                    <div className="space-y-6">
                      {/* Summary Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <div className="text-sm text-blue-600 mb-1">
                            Gross Income
                          </div>
                          <div className="text-2xl font-bold text-blue-900">
                            {formatCurrency(taxCalculation.grossIncome)}
                          </div>
                        </div>
                        <div className="p-4 bg-red-50 rounded-lg">
                          <div className="text-sm text-red-600 mb-1">
                            Total Tax
                          </div>
                          <div className="text-2xl font-bold text-red-900">
                            {formatCurrency(taxCalculation.totalTax)}
                          </div>
                          <div className="text-xs text-red-600">
                            {(
                              (taxCalculation.totalTax /
                                taxCalculation.grossIncome) *
                              100
                            ).toFixed(1)}
                            % of income
                          </div>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg">
                          <div className="text-sm text-green-600 mb-1">
                            Net Income
                          </div>
                          <div className="text-2xl font-bold text-green-900">
                            {formatCurrency(taxCalculation.netIncome)}
                          </div>
                          <div className="text-xs text-green-600">
                            Take-home amount
                          </div>
                        </div>
                      </div>

                      {/* Tax Breakdown */}
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3">
                          Tax Slab Breakdown
                        </h3>
                        <div className="space-y-2">
                          {taxCalculation.breakdown.map((slab, index) => (
                            <div
                              key={index}
                              className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                            >
                              <div>
                                <span className="font-medium">{slab.slab}</span>
                                <span className="text-sm text-gray-600 ml-2">
                                  @ {slab.rate}
                                </span>
                              </div>
                              <span className="font-semibold">
                                {formatCurrency(slab.tax)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Deductions Summary */}
                      {regime === "old" &&
                        taxCalculation.deductions.total > 0 && (
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-3">
                              Deductions Applied
                            </h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex justify-between">
                                <span>Standard Deduction:</span>
                                <span>
                                  {formatCurrency(
                                    taxCalculation.deductions.standardDeduction
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>Section 80C:</span>
                                <span>
                                  {formatCurrency(
                                    taxCalculation.deductions.section80C
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>Section 80D:</span>
                                <span>
                                  {formatCurrency(
                                    taxCalculation.deductions.section80D
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>HRA:</span>
                                <span>
                                  {formatCurrency(
                                    taxCalculation.deductions.hra
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between font-semibold border-t pt-2">
                                <span>Total Deductions:</span>
                                <span>
                                  {formatCurrency(
                                    taxCalculation.deductions.total
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      Enter your income details and click {"Calculate Tax"} to
                      see results
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Tax Regime Comparison</CardTitle>
                <CardDescription>
                  Compare old vs new tax regime for your income
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {savingsComparison.map((regime, index) => (
                    <div key={regime.regime} className="p-6 border rounded-lg">
                      <h3 className="text-lg font-semibold mb-4">
                        {regime.regime}
                      </h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span>Gross Income:</span>
                          <span className="font-medium">
                            {formatCurrency(income)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Deductions:</span>
                          <span className="font-medium">
                            {formatCurrency(regime.savings)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax Payable:</span>
                          <span className="font-medium text-red-600">
                            {formatCurrency(regime.tax)}
                          </span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="font-semibold">Net Income:</span>
                          <span className="font-semibold text-green-600">
                            {formatCurrency(income - regime.tax)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    Recommendation
                  </h4>
                  <p className="text-blue-800">
                    {savingsComparison[0].tax < savingsComparison[1].tax
                      ? `Old regime saves you ${formatCurrency(savingsComparison[1].tax - savingsComparison[0].tax)} in taxes.`
                      : `New regime saves you ${formatCurrency(savingsComparison[0].tax - savingsComparison[1].tax)} in taxes.`}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          {taxCalculation && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pie Chart */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Income Distribution</CardTitle>
                    <CardDescription>
                      Tax vs Net Income breakdown
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) =>
                              `${name} ${(percent * 100).toFixed(0)}%`
                            }
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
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
                  </CardContent>
                </Card>
              </motion.div>

              {/* Tax Slab Chart */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Tax Slab Analysis</CardTitle>
                    <CardDescription>Tax amount by income slab</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={taxSlabData}>
                          <XAxis
                            dataKey="slab"
                            angle={-45}
                            textAnchor="end"
                            height={80}
                          />
                          <YAxis
                            tickFormatter={(value) =>
                              `₹${(value / 1000).toFixed(0)}k`
                            }
                          />
                          <Tooltip
                            formatter={(value) =>
                              formatCurrency(value as number)
                            }
                          />
                          <Bar dataKey="tax" fill="#3B82F6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}

          {/* Tax Optimization Tips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingDown className="h-5 w-5 mr-2 text-green-600" />
                  Tax Optimization Tips
                </CardTitle>
                <CardDescription>
                  Ways to reduce your tax liability
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      title: "Section 80C Investments",
                      description: "Invest up to ₹1.5L in EPF, PPF, ELSS, NSC",
                      savings: "₹46,800",
                    },
                    {
                      title: "Health Insurance (80D)",
                      description: "Premium up to ₹25K for self and family",
                      savings: "₹7,800",
                    },
                    {
                      title: "Home Loan Interest",
                      description: "Deduction up to ₹2L under Section 24",
                      savings: "₹62,400",
                    },
                    {
                      title: "NPS Additional (80CCD)",
                      description: "Extra ₹50K deduction for NPS",
                      savings: "₹15,600",
                    },
                  ].map((tip, index) => (
                    <div key={tip.title} className="p-4 border rounded-lg">
                      <h4 className="font-semibold text-gray-900">
                        {tip.title}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {tip.description}
                      </p>
                      <div className="mt-2">
                        <Badge variant="outline" className="text-green-600">
                          Save up to {tip.savings}
                        </Badge>
                      </div>
                    </div>
                  ))}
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
                  AI Tax Advice
                </CardTitle>
                <CardDescription>
                  Personalized tax optimization strategies based on your profile
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!aiAdvice && !isLoadingAdvice && (
                  <div className="text-center py-8">
                    <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">
                      Get personalized tax advice from our AI advisor
                    </p>
                    <Button
                      onClick={generateAIAdvice}
                      disabled={!taxCalculation}
                    >
                      Generate Tax Advice
                    </Button>
                    {!taxCalculation && (
                      <p className="text-xs text-gray-400 mt-2">
                        Calculate your tax first to get advice
                      </p>
                    )}
                  </div>
                )}

                {isLoadingAdvice && (
                  <div className="text-center py-8">
                    <LoadingSpinner className="mx-auto mb-4" />
                    <p className="text-gray-500">
                      Analyzing your tax situation and generating advice...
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
                      <Button variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Download Report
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
