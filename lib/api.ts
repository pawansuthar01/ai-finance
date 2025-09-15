import axios from "axios";
import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem("authToken");
      window.location.href = "/auth/signin";
    }
    return Promise.reject(error);
  }
);
export async function POST({
  userId,
  cardNumber,
}: {
  userId: string;
  cardNumber: string;
}) {
  try {
    if (!userId || !cardNumber) {
      return NextResponse.json(
        { success: false, error: "Missing fields" },
        { status: 400 }
      );
    }

    // 👉 Demo score generate logic (replace with real API later)
    const generatedScore = Math.floor(Math.random() * (850 - 300 + 1)) + 300;

    const factors = [
      { factor: "Payment History", score: 90, impact: "Positive" },
      { factor: "Credit Utilization", score: 65, impact: "Negative" },
      { factor: "Length of Credit History", score: 80, impact: "Positive" },
    ];

    const recommendations = [
      "Pay your bills on time",
      "Keep utilization under 30%",
      "Don’t close old accounts",
    ];

    const masked = cardNumber.replace(/\d{12}(\d{4})/, "**** **** **** $1");

    const data = {
      score: generatedScore,
      cardMasked: masked,
      factors,
      recommendations,
      updatedAt: serverTimestamp(),
    };

    const ref = doc(db, "creditScores", userId);
    await setDoc(ref, data, { merge: true });

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error("❌ Credit Score API error:", err);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

// export async function get_score(req: Request) {
//   try {
//     const { userId, pan } = await req.json();

//     if (!userId || !pan) {
//       return NextResponse.json(
//         { success: false, error: "Missing userId or PAN" },
//         { status: 400 }
//       );
//     }

//     // ====== Call Real Credit Score API ======
//     const apiRes = await fetch("https://api.setu.co/credit-score", {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${process.env.SETU_API_KEY}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({ pan, consent: true }),
//     });

//     if (!apiRes.ok) {
//       const errText = await apiRes.text();
//       return NextResponse.json(
//         { success: false, error: errText },
//         { status: 500 }
//       );
//     }

//     const creditData = await apiRes.json();

//     // ====== Save in Firestore ======
//     const ref = doc(db, "creditScores", userId);
//     await setDoc(
//       ref,
//       {
//         score: creditData.score,
//         factors: creditData.factors || [],
//         recommendations: creditData.recommendations || [],
//         updatedAt: serverTimestamp(),
//       },
//       { merge: true }
//     );

//     return NextResponse.json({ success: true, data: creditData });
//   } catch (err: any) {
//     console.error("❌ Credit Score API error:", err);
//     return NextResponse.json(
//       { success: false, error: err.message },
//       { status: 500 }
//     );
//   }
// }

// API endpoints
export const apiEndpoints = {
  // Auth
  verifyToken: "/api/auth/verify",
  demoLogin: "/api/auth/demo",
  profile: "/api/auth/profile",

  // Finance
  budgetAdvice: "/api/finance/budget-advice",
  emiCalculator: "/api/finance/emi-calculator",
  chat: "/api/finance/chat",
  goals: "/api/finance/goals",
  expenses: "/api/finance/expenses",
  investmentAdvice: "/api/finance/investment-advice",
  taxCalculator: "/api/finance/tax-calculator",
  creditScore: "/api/finance/credit-score",
  history: "/api/finance/history",
};
