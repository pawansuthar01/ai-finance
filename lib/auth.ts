import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth } from "./firebase";

const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  try {
    if (!auth.app) {
      throw new Error("Firebase not configured");
    }
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Google sign in error:", error);
    throw error;
  }
}

export async function signInDemo() {
  try {
    // Create a demo user
    const demoUser = {
      uid: "demo-user-" + Date.now(),
      email: "demo@example.com",
      displayName: "Demo User",
      photoURL: null,
      isDemo: true,
    };

    // Store in localStorage for persistence
    localStorage.setItem("demoUser", JSON.stringify(demoUser));

    // Trigger a storage event to update other components
    window.dispatchEvent(new Event("storage"));

    return demoUser;
  } catch (error) {
    console.error("Demo sign in error:", error);
    throw error;
  }
}

export async function signOut() {
  try {
    // Clear demo user
    localStorage?.removeItem("demoUser");

    // Sign out from Firebase if configured
    if (auth.app) {
      await firebaseSignOut(auth);
    }

    // Trigger a storage event to update other components
    window.dispatchEvent(new Event("storage"));
  } catch (error) {
    console.error("Sign out error:", error);
    throw error;
  }
}
