"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Send,
  Bot,
  User,
  Lightbulb,
  TrendingUp,
  Calculator,
  Target,
} from "lucide-react";
import { generateFinancialAdvice } from "@/lib/openai";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toast } from "sonner";
import { useAuthContext } from "@/lib/auth-context";
import { demoChatHistory } from "@/lib/demo-data";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  advice?: {
    summary: string;
    actionPoints: string[];
    disclaimer: string;
  };
}

const quickQuestions = [
  "How should I start investing with ₹10,000 per month?",
  "Best tax saving options for my salary?",
  "Should I prepay my home loan or invest?",
  "How much emergency fund do I need?",
  "Which mutual funds are best for beginners?",
  "How to improve my credit score?",
];

export function AIChat() {
  const { user, isDemoMode } = useAuthContext();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load demo chat history for demo users
  useEffect(() => {
    if (isDemoMode) {
      const demoMessages: Message[] = demoChatHistory
        .map((chat) => [
          {
            id: `user-${chat.id}`,
            text: chat.message,
            isUser: true,
            timestamp: chat.timestamp,
          },
          {
            id: `ai-${chat.id}`,
            text: "Here's my analysis and recommendations:",
            isUser: false,
            timestamp: new Date(chat.timestamp.getTime() + 1000),
            advice: chat.response,
          },
        ])
        .flat();
      setMessages(demoMessages);
    }
  }, [isDemoMode]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (messageText?: string) => {
    const text = messageText || inputText.trim();
    if (!text) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await generateFinancialAdvice(text);
      const parsedAdvice = JSON.parse(response);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Here's my analysis and recommendations:",
        isUser: false,
        timestamp: new Date(),
        advice: parsedAdvice,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error getting AI response:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I encountered an error. Please try again.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      toast.error("Failed to get AI response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
      {/* Quick Questions Sidebar */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="lg:col-span-1"
      >
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="text-lg">Quick Questions</CardTitle>
            <CardDescription>
              Click on any question to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {quickQuestions.map((question, index) => (
                <div
                  key={index}
                  className="w-full border-2 hover:border-gray-500 hover:bg-gray-200  rounded-md cursor-pointer  text-left h-auto p-2 text-sm flex flex-col  items-start  leading-normal"
                  onClick={() => !isLoading && handleSendMessage(question)}
                >
                  <p className="flex items-center mb-1">
                    {index < 2 && <TrendingUp className="h-3 w-3 mr-1" />}
                    {index >= 2 && index < 4 && (
                      <Calculator className="h-3 w-3 mr-1" />
                    )}
                    {index >= 4 && <Target className="h-3 w-3 mr-1" />}
                  </p>
                  <p className="text-sm leading-normal  w-full">{question}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Chat Interface */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="lg:col-span-3"
      >
        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bot className="h-5 w-5 mr-2 text-blue-600" />
              AI Financial Advisor
            </CardTitle>
            <CardDescription>
              Ask me anything about personal finance, investments, or budgeting
            </CardDescription>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col min-h-0">
            {/* Messages */}
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-4">
                {messages.length === 0 && (
                  <div className="text-center py-8">
                    <Bot className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Welcome to your AI Financial Advisor!
                    </h3>
                    <p className="text-gray-600 mb-4">
                      I`m here to help you with personalized financial advice.
                      Ask me about:
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <Badge variant="secondary">Budget Planning</Badge>
                      <Badge variant="secondary">Investment Strategy</Badge>
                      <Badge variant="secondary">Tax Optimization</Badge>
                      <Badge variant="secondary">EMI Calculations</Badge>
                      <Badge variant="secondary">Financial Goals</Badge>
                    </div>
                  </div>
                )}

                <AnimatePresence>
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                      className={`flex ${message.isUser ? "justify-end" : "justify-start"} gap-2`}
                    >
                      {!message.isUser && (
                        <Avatar className="h-8 w-8 mt-1">
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}

                      <div
                        className={`max-w-[80%] ${message.isUser ? "order-first" : ""}`}
                      >
                        <div
                          className={`p-3 rounded-lg ${
                            message.isUser
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 text-gray-900"
                          }`}
                        >
                          <p className="text-sm">{message.text}</p>
                        </div>

                        {message.advice && (
                          <div className="mt-3 space-y-3">
                            {/* Summary */}
                            <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                              <div className="flex items-center mb-2">
                                <Lightbulb className="h-4 w-4 text-blue-600 mr-2" />
                                <span className="font-semibold text-blue-900">
                                  Summary
                                </span>
                              </div>
                              <p className="text-blue-800 text-sm">
                                {message.advice.summary}
                              </p>
                            </div>

                            {/* Action Points */}
                            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                              <div className="font-semibold text-green-900 mb-2">
                                Action Points
                              </div>
                              <ul className="space-y-1">
                                {message.advice.actionPoints.map(
                                  (point, index) => (
                                    <li
                                      key={index}
                                      className="flex items-start text-sm"
                                    >
                                      <span className="flex-shrink-0 w-5 h-5 bg-green-200 text-green-800 rounded-full text-xs flex items-center justify-center mr-2 mt-0.5">
                                        {index + 1}
                                      </span>
                                      <span className="text-green-800">
                                        {point}
                                      </span>
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>

                            {/* Disclaimer */}
                            <div className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                              <div className="text-xs text-yellow-800">
                                <span className="font-semibold">
                                  Disclaimer:
                                </span>{" "}
                                {message.advice.disclaimer}
                              </div>
                            </div>
                          </div>
                        )}

                        <p className="text-xs text-gray-500 mt-1">
                          {message.timestamp.toLocaleTimeString()}
                        </p>
                      </div>

                      {message.isUser && (
                        <Avatar className="h-8 w-8 mt-1">
                          <AvatarFallback className="bg-gray-100 text-gray-600">
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start gap-2"
                  >
                    <Avatar className="h-8 w-8 mt-1">
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-gray-100 p-3 rounded-lg">
                      <LoadingSpinner size="sm" />
                      <p className="text-sm text-gray-600 ml-2 mt-1">
                        Thinking...
                      </p>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="border-t pt-4 mt-4">
              <div className="flex space-x-2">
                <Input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me about your finances..."
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || !inputText.trim()}
                  size="icon"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Press Enter to send. I can help with budgeting, investments,
                loans, and more!
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
