"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { CreditScoreData } from "./creditService";
import { useAuthContext } from "./auth-context";
import { validateCardNumber } from "./utils";
import { POST } from "./api";

export function CreditScoreForm({
  onData,
}: {
  onData: (data: CreditScoreData) => void;
}) {
  const { user } = useAuthContext();
  const [card, setCard] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState<CreditScoreData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    if (!validateCardNumber(card)) {
      setError("Invalid card number");
      setLoading(false);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await POST({
        userId: user?.uid,
        cardNumber: card.replace(/\s+/g, ""),
      });

      const json = await res.json();
      if (!json.success) {
        setError(json.error || "Failed");
      } else {
        setSaved(json.data);
        onData(json.data);
        setCard("");
      }
    } catch (err: any) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block text-sm font-medium">Card Number</label>
        <Input
          value={card}
          onChange={(e) => setCard(e.target.value)}
          placeholder="XXXX XXXX XXXX XXXX"
          inputMode="numeric"
        />
        <div className="flex space-x-2">
          <Button type="submit" disabled={loading || !card}>
            Check & Save Score
          </Button>
        </div>
        {error && <p className="text-red-600 mt-1">{error}</p>}
      </form>
    </div>
  );
}
