// lib/budgetService.ts
import { Goal } from "@/components/goals/goals-tracker";
import { db } from "./firebase";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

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

// --- Create a budget for the user (only if not exist) ---
export const createBudget = async (uid: string, data: BudgetData) => {
  const docRef = doc(db, "budgets", uid);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    await setDoc(docRef, data);
    return data;
  } else {
    throw new Error("Budget already exists for this user.");
  }
};

// --- Get user's budget ---
export const getBudget = async (uid: string): Promise<BudgetData | null> => {
  const docRef = doc(db, "budgets", uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as BudgetData;
  }

  return null;
};

// --- Update existing budget ---
export const updateBudget = async (uid: string, data: Partial<BudgetData>) => {
  const docRef = doc(db, "budgets", uid);
  await setDoc(docRef, data, { merge: true });
  return await getBudget(uid);
};

//gols
export async function createGoal(userId: string, goal: any) {
  try {
    // goal add karo
    const docRef = await addDoc(collection(db, "goals"), {
      ...goal,
      userId,
      current: 0, // progress field initialize
      createdAt: serverTimestamp(),
    });

    // newly created doc fetch karo full data ke liye
    const newDoc = await getDoc(doc(db, "goals", docRef.id));

    if (newDoc.exists()) {
      return {
        success: true,
        data: { id: newDoc.id, ...(newDoc.data() as Omit<Goal, "id">) } as Goal, // ✅ full Goal object
      };
    }

    return { success: false, error: "Goal created but not found." };
  } catch (error) {
    console.error("❌ createGoal failed:", error);
    return { success: false, error };
  }
}

// ✅ GET: Fetch all goals for a user
export async function getGoals(userId: string) {
  try {
    const goalsRef = collection(db, "goals");
    const q = query(goalsRef, where("userId", "==", userId));
    const snapshot = await getDocs(q);

    const goals = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return { success: true, data: goals };
  } catch (err) {
    console.error("❌ getGoals failed:", err);
    return { success: false, error: err };
  }
}

// ✅ UPDATE: Update existing goal
export async function updateGoal(goalId: string, updates: any) {
  try {
    const goalRef = doc(db, "goals", goalId);

    // undefined values hatao
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    // agar Date bheja to string banao
    if (cleanUpdates.deadline instanceof Date) {
      cleanUpdates.deadline = cleanUpdates.deadline.toISOString();
    }

    // update in Firestore
    await updateDoc(goalRef, {
      ...cleanUpdates,
      updatedAt: serverTimestamp(),
    });

    // fresh doc fetch karo
    const updatedSnap = await getDoc(goalRef);

    if (updatedSnap.exists()) {
      return {
        success: true,
        data: {
          id: updatedSnap.id,
          ...(updatedSnap.data() as Omit<Goal, "id">),
        } as Goal,
      };
    }

    return { success: false, error: "Updated doc not found" };
  } catch (err) {
    console.error("❌ updateGoal failed:", err);
    return { success: false, error: err };
  }
}

export async function incrementGoal(goalId: string, amount: number) {
  if (typeof amount !== "number" || amount <= 0) {
    return { success: false, error: "Invalid amount provided." };
  }

  try {
    const goalRef = doc(db, "goals", goalId);
    await updateDoc(goalRef, {
      current: increment(amount),
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error("❌ incrementGoal failed:", err);
    return { success: false, error: err };
  }
}
