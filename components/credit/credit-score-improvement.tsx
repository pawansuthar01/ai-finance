"use client";

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle,
  TrendingUp,
  AlertCircle,
  Target,
  Calendar,
  CreditCard,
  Shield,
} from "lucide-react";
import { useAuthContext } from "@/lib/auth-context";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useEffect, useState } from "react";
import { CreditScoreForm } from "@/lib/CreditScoreForm";

type Factor = {
  factor: string;
  score: number;
  impact: "Positive" | "Negative";
};

type CreditScoreData = {
  score: number;
  factors: Factor[];
  recommendations: string[];
  updatedAt?: any;
};
const scoreRanges = [
  {
    min: 750,
    max: 900,
    label: "Excellent",
    color: "bg-green-500",
    description: "You qualify for the best rates and terms",
  },
  {
    min: 700,
    max: 749,
    label: "Good",
    color: "bg-blue-500",
    description: "Good rates available, room for improvement",
  },
  {
    min: 650,
    max: 699,
    label: "Fair",
    color: "bg-yellow-500",
    description: "Average rates, focus on improvement",
  },
  {
    min: 600,
    max: 649,
    label: "Poor",
    color: "bg-orange-500",
    description: "Limited options, needs significant work",
  },
  {
    min: 300,
    max: 599,
    label: "Very Poor",
    color: "bg-red-500",
    description: "Urgent action needed",
  },
];

const improvementTips = [
  {
    title: "Pay Bills on Time",
    description: "Payment history is 35% of your credit score",
    impact: "High",
    timeframe: "1-2 months",
    icon: Calendar,
    steps: [
      "Set up automatic payments for at least minimum amounts",
      "Use calendar reminders for due dates",
      "Pay before due date to avoid late fees",
      "Consider paying twice a month to reduce balances",
    ],
  },
  {
    title: "Reduce Credit Utilization",
    description: "Keep utilization below 30% of your credit limit",
    impact: "High",
    timeframe: "1-2 months",
    icon: CreditCard,
    steps: [
      "Pay down existing balances",
      "Request credit limit increases",
      "Spread balances across multiple cards",
      "Make payments before statement closes",
    ],
  },
  {
    title: "Don't Close Old Accounts",
    description: "Length of credit history matters",
    impact: "Medium",
    timeframe: "3-6 months",
    icon: Shield,
    steps: [
      "Keep old accounts active with small purchases",
      "Avoid closing your oldest credit card",
      "Use old cards occasionally to keep them active",
      "Monitor for unexpected closures",
    ],
  },
  {
    title: "Monitor Credit Report",
    description: "Check for errors and dispute them",
    impact: "Medium",
    timeframe: "2-4 months",
    icon: CheckCircle,
    steps: [
      "Get free annual credit reports",
      "Dispute any errors you find",
      "Monitor for identity theft",
      "Set up credit monitoring alerts",
    ],
  },
];

export function CreditScoreImprovement() {
  const { user } = useAuthContext();
  const [data, setData] = useState<CreditScoreData | null>(null);
  const [loading, setLoading] = useState(false);
  const currentScore = data?.score || 0;
  const currentRange = scoreRanges.find(
    (range) => currentScore >= range.min && currentScore <= range.max
  );

  const getScorePosition = (score: number) => {
    return ((score - 300) / (900 - 300)) * 100;
  };

  const fetchScore = async () => {
    if (!user?.uid) return;
    try {
      const ref = doc(db, "creditScores", user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setData(snap.data() as CreditScoreData);
      } else {
        setData(null);
      }
    } catch (err) {
      console.error("❌ Failed to fetch credit score:", err);
    } finally {
      setLoading(false);
    }
  };
  const updateScore = async (newScore: number) => {
    if (!user?.uid) return;
    try {
      const ref = doc(db, "creditScores", user.uid);
      await setDoc(
        ref,
        {
          score: newScore,
          factors: data?.factors || [],
          recommendations: data?.recommendations || [],
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await fetchScore();
    } catch (err) {
      console.error("❌ Failed to update score:", err);
    }
  };

  useEffect(() => {
    fetchScore();
  }, [user]);

  if (loading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <div className="space-y-6">
      {/* Current Credit Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center">
              <TrendingUp className="h-6 w-6 mr-2 text-blue-600" />
              Your Credit Score
            </CardTitle>
            <CardDescription>
              Current score and rating breakdown
              <br />
              current demo data show (coming soon.)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-6">
              <div className="text-6xl font-bold text-gray-900 mb-2">
                {currentScore}
              </div>
              <Badge
                className={`${currentRange?.color} text-white text-lg px-4 py-1`}
              >
                {currentRange?.label}
              </Badge>
              <p className="text-gray-600 mt-2">{currentRange?.description}</p>
            </div>

            {/* Score Range Visualization */}
            <div className="relative mb-8">
              <div className="h-4 bg-gradient-to-r from-red-500 via-yellow-500 via-blue-500 to-green-500 rounded-full"></div>
              <div
                className="absolute top-0 w-4 h-4 bg-white border-2 border-gray-800 rounded-full transform -translate-x-1/2"
                style={{ left: `${getScorePosition(currentScore)}%` }}
              ></div>
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>300</span>
                <span>600</span>
                <span>700</span>
                <span>750</span>
                <span>900</span>
              </div>
            </div>

            {/* Score Factors */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Score Breakdown</h3>
              {data?.factors.map((factor, index) => (
                <div key={factor.factor} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{factor.factor}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        {factor.score}/100
                      </span>
                      <Badge
                        variant={
                          factor.impact === "Positive" ? "default" : "secondary"
                        }
                        className={
                          factor.impact === "Positive"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {factor.impact}
                      </Badge>
                    </div>
                  </div>
                  <Progress value={factor.score} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
      <CreditScoreForm onData={(data) => setData(data as CreditScoreData)} />

      {/* Improvement Plan */}
      <Tabs defaultValue="tips" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="tips">Improvement Tips</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="tips" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {improvementTips.map((tip, index) => (
              <motion.div
                key={tip.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <tip.icon className="h-5 w-5 text-blue-600" />
                        <CardTitle className="text-lg">{tip.title}</CardTitle>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            tip.impact === "High" ? "default" : "secondary"
                          }
                        >
                          {tip.impact} Impact
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          {tip.timeframe}
                        </p>
                      </div>
                    </div>
                    <CardDescription>{tip.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Action Steps:</h4>
                      <ul className="space-y-1">
                        {tip.steps.map((step, stepIndex) => (
                          <li
                            key={stepIndex}
                            className="flex items-start text-sm"
                          >
                            <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2 text-purple-600" />
                  Credit Score Improvement Timeline
                </CardTitle>
                <CardDescription>
                  Expected progress over the next 12 months
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {[
                    {
                      month: "1-2 Months",
                      expectedScore: currentScore + 15,
                      actions: [
                        "Pay all bills on time",
                        "Reduce credit utilization below 30%",
                      ],
                      color: "bg-blue-500",
                    },
                    {
                      month: "3-4 Months",
                      expectedScore: currentScore + 35,
                      actions: [
                        "Dispute any credit report errors",
                        "Keep old accounts open",
                      ],
                      color: "bg-purple-500",
                    },
                    {
                      month: "6 Months",
                      expectedScore: currentScore + 55,
                      actions: [
                        "Maintain good payment history",
                        "Monitor credit regularly",
                      ],
                      color: "bg-green-500",
                    },
                    {
                      month: "12 Months",
                      expectedScore: Math.min(currentScore + 80, 850),
                      actions: [
                        "Continue good habits",
                        "Consider becoming authorized user",
                      ],
                      color: "bg-emerald-500",
                    },
                  ].map((milestone, index) => (
                    <div
                      key={milestone.month}
                      className="flex items-start space-x-4"
                    >
                      <div
                        className={`w-4 h-4 ${milestone.color} rounded-full mt-2 flex-shrink-0`}
                      ></div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-semibold">{milestone.month}</h3>
                          <div className="text-right">
                            <div className="text-lg font-bold text-gray-900">
                              {milestone.expectedScore}
                            </div>
                            <div className="text-sm text-green-600">
                              +{milestone.expectedScore - currentScore} points
                            </div>
                          </div>
                        </div>
                        <ul className="space-y-1">
                          {milestone.actions.map((action, actionIndex) => (
                            <li
                              key={actionIndex}
                              className="text-sm text-gray-600 flex items-center"
                            >
                              <CheckCircle className="h-3 w-3 text-green-500 mr-2" />
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2 text-yellow-600" />
                    Credit Monitoring
                  </CardTitle>
                  <CardDescription>
                    Keep track of changes to your credit
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {[
                      "Get free credit reports from all 3 bureaus annually",
                      "Set up credit monitoring alerts",
                      "Check credit score monthly",
                      "Review credit card statements carefully",
                      "Monitor for signs of identity theft",
                    ].map((item, index) => (
                      <div key={index} className="flex items-start">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t">
                    <Button className="w-full">Set Up Credit Monitoring</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Quick Recommendations</CardTitle>
                  <CardDescription>
                    Immediate actions you can take
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data?.recommendations.map((rec, index) => (
                      <div
                        key={index}
                        className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500"
                      >
                        <p className="text-sm text-blue-800">{rec}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 p-4 bg-green-50 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-2">
                      Pro Tip
                    </h4>
                    <p className="text-sm text-green-800">
                      Focus on the two most impactful factors: payment history
                      and credit utilization. These account for 65% of your
                      credit score.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
