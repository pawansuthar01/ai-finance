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
import { Calculator, Download, PieChart, BarChart3 } from "lucide-react";
import { calculateEMI, EMICalculation } from "@/lib/financial-calculations";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"];

export function EMICalculator() {
  const [loanAmount, setLoanAmount] = useState(2500000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTenure, setLoanTenure] = useState(20);
  const [emiData, setEmiData] = useState<EMICalculation | null>(null);

  const calculateEMIData = () => {
    const data = calculateEMI(loanAmount, interestRate, loanTenure);
    setEmiData(data);
  };

  const pieData = emiData
    ? [
        { name: "Principal", value: loanAmount, color: "#3B82F6" },
        { name: "Interest", value: emiData.totalInterest, color: "#EF4444" },
      ]
    : [];

  const yearlyData = emiData
    ? Array.from({ length: loanTenure }, (_, yearIndex) => {
        const startMonth = yearIndex * 12 + 1;
        const endMonth = Math.min(
          (yearIndex + 1) * 12,
          emiData.amortizationSchedule.length
        );

        const yearData = emiData.amortizationSchedule.slice(
          startMonth - 1,
          endMonth
        );
        const totalPrincipal = yearData.reduce(
          (sum, month) => sum + month.principal,
          0
        );
        const totalInterest = yearData.reduce(
          (sum, month) => sum + month.interest,
          0
        );

        return {
          year: yearIndex + 1,
          principal: totalPrincipal,
          interest: totalInterest,
          balance: yearData[yearData.length - 1]?.balance || 0,
        };
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* EMI Calculator Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="h-5 w-5 mr-2 text-blue-600" />
                Loan Details
              </CardTitle>
              <CardDescription>Enter your loan parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="loanAmount">Loan Amount (₹)</Label>
                <Input
                  id="loanAmount"
                  type="number"
                  value={loanAmount}
                  onChange={(e) =>
                    setLoanAmount(parseFloat(e.target.value) || 0)
                  }
                  placeholder="25,00,000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="interestRate">
                  Interest Rate (% per annum)
                </Label>
                <Input
                  id="interestRate"
                  type="number"
                  step="0.1"
                  value={interestRate}
                  onChange={(e) =>
                    setInterestRate(parseFloat(e.target.value) || 0)
                  }
                  placeholder="8.5"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loanTenure">Loan Tenure (years)</Label>
                <Input
                  id="loanTenure"
                  type="number"
                  value={loanTenure}
                  onChange={(e) => setLoanTenure(parseInt(e.target.value) || 0)}
                  placeholder="20"
                />
              </div>
              <Button onClick={calculateEMIData} className="w-full">
                Calculate EMI
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* EMI Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>EMI Results</CardTitle>
              <CardDescription>Your loan calculation summary</CardDescription>
            </CardHeader>
            <CardContent>
              {emiData ? (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-600 mb-1">
                      Monthly EMI
                    </div>
                    <div className="text-2xl font-bold text-blue-900">
                      ₹{emiData.emi.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-sm text-green-600 mb-1">
                      Total Payment
                    </div>
                    <div className="text-xl font-bold text-green-900">
                      ₹{emiData.totalPayment.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="text-sm text-red-600 mb-1">
                      Total Interest
                    </div>
                    <div className="text-xl font-bold text-red-900">
                      ₹{emiData.totalInterest.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Badge variant="outline">
                      Principal: ₹{loanAmount.toLocaleString("en-IN")}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Click{`"Calculate EMI" `}to see results
                </div>
              )}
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
              <CardTitle>Loan Comparison</CardTitle>
              <CardDescription>Compare different scenarios</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="p-3 border rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Rate: 8%</span>
                    <span className="text-sm text-green-600">
                      ₹
                      {calculateEMI(
                        loanAmount,
                        8,
                        loanTenure
                      ).emi.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Save: ₹
                    {(emiData?.emi || 0) -
                      calculateEMI(loanAmount, 8, loanTenure).emi}
                    /month
                  </div>
                </div>
                <div className="p-3 border rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Rate: 9%</span>
                    <span className="text-sm text-red-600">
                      ₹
                      {calculateEMI(
                        loanAmount,
                        9,
                        loanTenure
                      ).emi.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Extra: ₹
                    {calculateEMI(loanAmount, 9, loanTenure).emi -
                      (emiData?.emi || 0)}
                    /month
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Button variant="outline" className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Export Schedule
                </Button>
                <Button variant="outline" className="w-full">
                  <PieChart className="h-4 w-4 mr-2" />
                  Compare Loans
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts and Analysis */}
      {emiData && (
        <Tabs defaultValue="analysis" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="schedule">Payment Schedule</TabsTrigger>
            <TabsTrigger value="breakdown">Yearly Breakdown</TabsTrigger>
          </TabsList>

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
                    <CardTitle>Principal vs Interest</CardTitle>
                    <CardDescription>Total payment breakdown</CardDescription>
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
                              `₹${value.toLocaleString("en-IN")}`
                            }
                          />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Outstanding Balance Chart */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Outstanding Balance</CardTitle>
                    <CardDescription>Loan balance over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={yearlyData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="year" />
                          <YAxis
                            tickFormatter={(value) =>
                              `₹${(value / 100000).toFixed(0)}L`
                            }
                          />
                          <Tooltip
                            formatter={(value) =>
                              `₹${value.toLocaleString("en-IN")}`
                            }
                          />
                          <Line
                            type="monotone"
                            dataKey="balance"
                            stroke="#3B82F6"
                            strokeWidth={2}
                            dot={{ fill: "#3B82F6" }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Key Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Key Insights</CardTitle>
                  <CardDescription>
                    Important points about your loan
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-blue-900">
                        {(
                          (emiData.totalInterest / emiData.totalPayment) *
                          100
                        ).toFixed(1)}
                        %
                      </div>
                      <div className="text-sm text-blue-600">
                        Interest Component
                      </div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-green-900">
                        ₹
                        {Math.round(
                          emiData.totalInterest / (loanTenure * 12)
                        ).toLocaleString("en-IN")}
                      </div>
                      <div className="text-sm text-green-600">
                        Avg. Monthly Interest
                      </div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-purple-900">
                        {Math.round((loanTenure * 12) / 2)}
                      </div>
                      <div className="text-sm text-purple-600">
                        Break-even Month
                      </div>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg text-center">
                      <div className="text-2xl font-bold text-orange-900">
                        ₹{Math.round(loanAmount * 0.2).toLocaleString("en-IN")}
                      </div>
                      <div className="text-sm text-orange-600">
                        Recommended Down Payment
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Amortization Schedule</CardTitle>
                  <CardDescription>
                    Monthly payment breakdown (first 12 months)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Month</th>
                          <th className="text-right p-2">EMI</th>
                          <th className="text-right p-2">Principal</th>
                          <th className="text-right p-2">Interest</th>
                          <th className="text-right p-2">Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {emiData.amortizationSchedule
                          .slice(0, 12)
                          .map((month) => (
                            <tr
                              key={month.month}
                              className="border-b hover:bg-gray-50"
                            >
                              <td className="p-2">{month.month}</td>
                              <td className="p-2 text-right">
                                ₹{month.emi.toLocaleString("en-IN")}
                              </td>
                              <td className="p-2 text-right text-green-600">
                                ₹{month.principal.toLocaleString("en-IN")}
                              </td>
                              <td className="p-2 text-right text-red-600">
                                ₹{month.interest.toLocaleString("en-IN")}
                              </td>
                              <td className="p-2 text-right">
                                ₹{month.balance.toLocaleString("en-IN")}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-4 text-center">
                    <Button variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Download Full Schedule
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="breakdown" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Yearly Payment Breakdown</CardTitle>
                  <CardDescription>
                    Annual principal vs interest payments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80 mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={yearlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="year" />
                        <YAxis
                          tickFormatter={(value) =>
                            `₹${(value / 1000).toFixed(0)}k`
                          }
                        />
                        <Tooltip
                          formatter={(value) =>
                            `₹${value.toLocaleString("en-IN")}`
                          }
                        />
                        <Line
                          type="monotone"
                          dataKey="principal"
                          stroke="#10B981"
                          strokeWidth={2}
                          name="Principal"
                        />
                        <Line
                          type="monotone"
                          dataKey="interest"
                          stroke="#EF4444"
                          strokeWidth={2}
                          name="Interest"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Year</th>
                          <th className="text-right p-2">Principal</th>
                          <th className="text-right p-2">Interest</th>
                          <th className="text-right p-2">Total Payment</th>
                          <th className="text-right p-2">Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {yearlyData.slice(0, 10).map((year) => (
                          <tr
                            key={year.year}
                            className="border-b hover:bg-gray-50"
                          >
                            <td className="p-2">{year.year}</td>
                            <td className="p-2 text-right text-green-600">
                              ₹{year.principal.toLocaleString("en-IN")}
                            </td>
                            <td className="p-2 text-right text-red-600">
                              ₹{year.interest.toLocaleString("en-IN")}
                            </td>
                            <td className="p-2 text-right">
                              ₹
                              {(year.principal + year.interest).toLocaleString(
                                "en-IN"
                              )}
                            </td>
                            <td className="p-2 text-right">
                              ₹{year.balance.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
