"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { signInWithGoogle, signInDemo } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Brain, Mail, User } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function SignIn() {
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const router = useRouter();

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const user = await signInWithGoogle();
      if (user) {
        toast.success("Successfully signed in!");
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Sign in error:", error);
      toast.error("Failed to sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setIsDemoLoading(true);
    try {
      const user = await signInDemo();
      console.log("Demo user:", user);
      if (user) {
        toast.success("Demo mode activated!");
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Demo sign in error:", error);
      toast.error("Failed to start demo. Please try again.");
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center space-x-2 mb-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                <Brain className="h-7 w-7 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                AI Finance Coach
              </span>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome Back
            </h1>
            <p className="text-gray-600">
              Sign in to access your financial dashboard
            </p>
          </div>

          <Card>
            <CardHeader className="text-center">
              <CardTitle>Choose Your Sign-in Method</CardTitle>
              <CardDescription>
                Sign in with Google or try our demo mode to explore features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Google Sign In */}
              <Button
                onClick={handleGoogleSignIn}
                disabled={isLoading || isDemoLoading}
                className="w-full h-12 text-lg"
                size="lg"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                ) : (
                  <Mail className="mr-2 h-5 w-5" />
                )}
                Continue with Google
              </Button>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">
                    Or
                  </span>
                </div>
              </div>

              {/* Demo Mode */}
              <Button
                onClick={() => toast.info("please Continue with Google ")}
                disabled={isLoading || isDemoLoading}
                variant="outline"
                className="w-full h-12 text-lg"
                size="lg"
              >
                {isDemoLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2" />
                ) : (
                  <User className="mr-2 h-5 w-5" />
                )}
                Try Demo Mode
              </Button>

              {/* Demo Features */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">
                  Demo Mode Features:
                </h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Pre-loaded sample financial data</li>
                  <li>• All AI features fully functional</li>
                  <li>• No personal information required</li>
                  <li>• Perfect for testing and evaluation</li>
                </ul>
              </div>

              {/* Back to Home */}
              <div className="text-center pt-4">
                <Link
                  href="/"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  ← Back to Home
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Security Note */}
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>🔒 Your data is encrypted and secure</p>
            <p className="mt-2">
              By signing in, you agree to our{" "}
              <Link href="#" className="text-blue-600 hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="#" className="text-blue-600 hover:underline">
                Privacy Policy
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
