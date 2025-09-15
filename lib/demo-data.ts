// Demo data for testing and demonstration

import { Goal } from "@/components/goals/goals-tracker";

export const demoUser = {
  uid: "demo-user-123",
  email: "demo@example.com",
  displayName: "Demo User",
  photoURL: null,
  isDemo: true,
  profile: {
    age: 28,
    occupation: "Software Engineer",
    monthlyIncome: 80000,
    riskTolerance: "moderate",
    financialGoals: ["Emergency Fund", "Home Purchase", "Retirement"],
    city: "Bangalore",
  },
};

export const demoExpenses = [
  {
    id: "1",
    category: "Food",
    amount: 12000,
    date: "2024-01-15",
    description: "Groceries and dining",
  },
  {
    id: "2",
    category: "Transport",
    amount: 8000,
    date: "2024-01-14",
    description: "Fuel and public transport",
  },
  {
    id: "3",
    category: "Utilities",
    amount: 3500,
    date: "2024-01-13",
    description: "Electricity and internet",
  },
  {
    id: "4",
    category: "Entertainment",
    amount: 5000,
    date: "2024-01-12",
    description: "Movies and subscriptions",
  },
  {
    id: "5",
    category: "Healthcare",
    amount: 2500,
    date: "2024-01-11",
    description: "Medical checkup",
  },
  {
    id: "6",
    category: "Shopping",
    amount: 15000,
    date: "2024-01-10",
    description: "Clothing and electronics",
  },
];

export const demoGoals: Goal[] = [
  {
    id: "1",
    title: "Emergency Fund",
    target: 500000,
    current: 150000,
    deadline: "2024-12-31",
    category: "Safety Net",
    priority: "High",
    monthlyContribution: 25000,
  },
  {
    id: "2",
    title: "Home Down Payment",
    target: 2000000,
    current: 400000,
    deadline: "2026-03-31",
    category: "Real Estate",
    priority: "High",
    monthlyContribution: 50000,
  },
  {
    id: "3",
    title: "Vacation Fund",
    target: 200000,
    current: 75000,
    deadline: "2024-06-30",
    category: "Lifestyle",
    priority: "Medium",
    monthlyContribution: 15000,
  },
];

export const demoBudget = {
  monthlyIncome: 80000,
  expenses: {
    needs: 40000,
    wants: 20000,
    savings: 20000,
  },
  categories: [
    { name: "Housing", budgeted: 25000, spent: 25000, category: "needs" },
    { name: "Food", budgeted: 12000, spent: 11500, category: "needs" },
    { name: "Transportation", budgeted: 8000, spent: 8500, category: "needs" },
    { name: "Entertainment", budgeted: 8000, spent: 6000, category: "wants" },
    { name: "Shopping", budgeted: 12000, spent: 15000, category: "wants" },
    { name: "Investments", budgeted: 15000, spent: 15000, category: "savings" },
    {
      name: "Emergency Fund",
      budgeted: 5000,
      spent: 5000,
      category: "savings",
    },
  ],
};

export const demoChatHistory = [
  {
    id: "1",
    message: "How should I start investing with ₹10,000 per month?",
    response: {
      summary:
        "₹10,000 monthly SIP ke saath diversified portfolio banayiye. Equity mutual funds mein 70% aur debt funds mein 30% allocation recommend karunga.",
      actionPoints: [
        "Large cap mutual fund mein ₹4,000 monthly SIP start kariye",
        "Mid cap fund mein ₹3,000 stability ke liye",
        "Debt fund mein ₹3,000 conservative returns ke liye",
        "Emergency fund pehle complete kariye",
      ],
      disclaimer: "Market risks hain. Professional advisor se consult kariye.",
    },
    timestamp: new Date("2024-01-15T10:30:00"),
  },
  {
    id: "2",
    message: "Best tax saving options for salary of ₹8 lakhs?",
    response: {
      summary:
        "₹8 LPA salary ke liye Section 80C under ELSS mutual funds best option hai tax saving + returns ke liye.",
      actionPoints: [
        "ELSS funds mein ₹1.5 lakh annual investment",
        "PPF account open kariye long term ke liye",
        "Health insurance premium 80D ke under claim kariye",
        "HRA exemption properly calculate kariye",
      ],
      disclaimer: "Tax laws complex hain. CA se final advice lein.",
    },
    timestamp: new Date("2024-01-14T15:45:00"),
  },
];

export const demoPortfolio = {
  totalValue: 450000,
  totalInvested: 380000,
  returns: 70000,
  returnPercentage: 18.42,
  investments: [
    {
      name: "Equity Mutual Funds",
      value: 280000,
      invested: 240000,
      allocation: 62,
      returns: 16.67,
    },
    {
      name: "Debt Funds",
      value: 105000,
      invested: 100000,
      allocation: 23,
      returns: 5.0,
    },
    {
      name: "Gold",
      value: 45000,
      invested: 40000,
      allocation: 10,
      returns: 12.5,
    },
    {
      name: "FD",
      value: 20000,
      invested: 20000,
      allocation: 4,
      returns: 0,
    },
  ],
};

export const demoCreditScore = {
  score: 745,
  category: "Good",
  factors: [
    { factor: "Payment History", score: 85, impact: "Positive" },
    { factor: "Credit Utilization", score: 70, impact: "Needs Improvement" },
    { factor: "Credit History Length", score: 60, impact: "Fair" },
    { factor: "Credit Mix", score: 80, impact: "Good" },
    { factor: "New Credit", score: 90, impact: "Excellent" },
  ],
  recommendations: [
    "Keep credit utilization below 30%",
    "Pay all bills on time consistently",
    "Avoid closing old credit accounts",
    "Monitor credit report regularly",
  ],
};
