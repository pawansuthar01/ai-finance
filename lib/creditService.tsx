// lib/creditService.ts
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export type Factor = {
  factor: string;
  score: number;
  impact: "Positive" | "Neutral" | "Negative";
};
export type CreditScoreData = {
  cardMasked: string;
  score: number;
  factors: Factor[];
  recommendations: string[];
  createdAt?: any;
  updatedAt?: any;
};

// simple deterministic score generator (replaceable with real API)
export function generateScoreFromCard(cardNumber: string): CreditScoreData {
  const lastDigit = parseInt(cardNumber.slice(-1)) || 0;
  // base score formula — deterministic but varied by card digits
  const base = 620 + lastDigit * 8; // gives 620-692 range
  const utilizationFactor = Math.max(
    0,
    100 - (parseInt(cardNumber.slice(-2)) % 80)
  );
  const paymentFactor = 60 + (parseInt(cardNumber.slice(-3)) % 40); // 60-99

  const score = Math.max(
    300,
    Math.min(
      850,
      Math.round(base * 0.5 + paymentFactor * 0.3 + utilizationFactor * 0.2)
    )
  );

  const factors: Factor[] = [
    {
      factor: "Payment History",
      score: Math.min(100, paymentFactor),
      impact:
        paymentFactor > 75
          ? "Positive"
          : paymentFactor > 60
            ? "Neutral"
            : "Negative",
    },
    {
      factor: "Credit Utilization",
      score: Math.min(100, Math.round(utilizationFactor)),
      impact:
        utilizationFactor < 30
          ? "Positive"
          : utilizationFactor < 60
            ? "Neutral"
            : "Negative",
    },
    { factor: "Length of Credit", score: 55, impact: "Neutral" },
    { factor: "New Credit / Hard Inquiries", score: 65, impact: "Neutral" },
  ];

  const recommendations = [
    "Pay bills on time.",
    "Keep credit utilization below 30%.",
    "Avoid opening multiple new credit accounts at once.",
    "Monitor your credit report regularly.",
  ];

  return {
    cardMasked: maskCard(cardNumber),
    score,
    factors,
    recommendations,
  };
}

export function maskCard(cardNumber: string) {
  const last4 = cardNumber.slice(-4);
  return `**** **** **** ${last4}`;
}

// Save to Firestore under creditScores/{userId}
export async function saveCreditScore(userId: string, data: CreditScoreData) {
  const ref = doc(db, "creditScores", userId);
  await setDoc(
    ref,
    {
      ...data,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as CreditScoreData) : null;
}
