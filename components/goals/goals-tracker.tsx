"use client";

import { useEffect, useState } from "react";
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
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Target,
  Calendar,
  TrendingUp,
  Edit,
  Trash2,
  CheckCircle,
} from "lucide-react";
import { demoGoals } from "@/lib/demo-data";
import { toast } from "sonner";
import {
  createGoal,
  getGoals,
  incrementGoal,
  updateGoal,
} from "@/lib/firebase_servis";
import { useAuthContext } from "@/lib/auth-context";
export interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  deadline: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  monthlyContribution: number;
}

const goalCategories = [
  "Emergency Fund",
  "Home Purchase",
  "Car Purchase",
  "Education",
  "Vacation",
  "Retirement",
  "Investment",
  "Wedding",
  "Business",
  "Other",
];

const priorityColors = {
  High: "bg-red-100 text-red-800",
  Medium: "bg-yellow-100 text-yellow-800",
  Low: "bg-green-100 text-green-800",
};

export function GoalsTracker() {
  const { user, isDemoMode, loading } = useAuthContext();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({
    title: "",
    target: 0,
    current: 0,
    deadline: "",
    category: "",
    priority: "Medium",
    monthlyContribution: 0,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const calculateMonthsToGoal = (
    current: number,
    target: number,
    monthlyContribution: number
  ) => {
    if (monthlyContribution <= 0) return Infinity;
    return Math.ceil((target - current) / monthlyContribution);
  };
  const getData = async () => {
    if (isDemoMode) {
      setGoals(demoGoals);
      return;
    }
    if (!user?.uid || loading) return;
    const data = await getGoals(user?.uid);
    if (data.success) {
      setGoals(data?.data as Goal[]);
    }
  };
  useEffect(() => {
    getData();
  }, [user]);
  const handleAddGoal = async () => {
    if (
      !newGoal.title ||
      !newGoal.target ||
      !newGoal.deadline ||
      !newGoal.category
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!isEditMode) {
      const goal = {
        title: newGoal.title,
        target: newGoal.target || 0,
        current: newGoal.current || 0,
        deadline: newGoal.deadline || "",
        category: newGoal.category || "",
        priority: newGoal.priority || "Medium",
        monthlyContribution: newGoal.monthlyContribution || 0,
      };
      if (!user?.uid) return;

      const res = await createGoal(user?.uid, goal);

      if (res.success && res.data) {
        toast.success("Goal added successfully!");

        setGoals([...goals, res.data]);
      }
    } else {
      const res = await updateGoal(newGoal.id as string, newGoal);
      if (res.success && res?.data) {
        setGoals(goals.map((g) => (g.id === newGoal.id ? res.data : g))); // ✅ UI sync
        toast.success("Goal updated!");
        toast.success("Goal updated successfully!");
      }
    }

    setNewGoal({
      title: "",
      target: 0,
      current: 0,
      deadline: "",
      category: "",
      priority: "Medium",
      monthlyContribution: 0,
    });
    setIsAddingGoal(false);
  };

  const handelEditSet = (goal: Goal) => {
    setIsEditMode(true);
    setNewGoal(goal);
    setIsAddingGoal(true);
  };
  const handleUpdateProgress = async (goalId: string, amount: number) => {
    setGoals(
      goals.map((goal) =>
        goal.id === goalId
          ? { ...goal, current: Math.min(goal.current + amount, goal.target) }
          : goal
      )
    );

    toast.success("Progress updated!");
    if (!user?.uid) return;
    await incrementGoal(goalId, amount);
  };

  const totalGoalsValue = goals.reduce((sum, goal) => sum + goal.target, 0);
  const totalProgress = goals.reduce((sum, goal) => sum + goal.current, 0);
  const completedGoals = goals.filter(
    (goal) => goal.current >= goal.target
  ).length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Goals
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {goals.length}
                  </p>
                </div>
                <Target className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {completedGoals}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Value
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totalGoalsValue)}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Progress</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {((totalProgress / totalGoalsValue) * 100).toFixed(0)}%
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Add Goal Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">
          Your Financial Goals
        </h2>
        <Dialog
          open={isAddingGoal}
          onOpenChange={() => {
            (setIsAddingGoal((prev) => !prev), setIsEditMode(false));
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Financial Goal</DialogTitle>
              <DialogDescription>
                Set a new financial target and track your progress
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Goal Title</Label>
                <Input
                  id="title"
                  value={newGoal.title}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, title: e.target.value })
                  }
                  placeholder="e.g., Emergency Fund"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="target">Target Amount (₹)</Label>
                  <Input
                    id="target"
                    type="number"
                    value={newGoal.target}
                    onChange={(e) =>
                      setNewGoal({
                        ...newGoal,
                        target: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="500000"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="current">Current Amount (₹)</Label>
                  <Input
                    id="current"
                    type="number"
                    value={newGoal.current}
                    onChange={(e) =>
                      setNewGoal({
                        ...newGoal,
                        current: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    onValueChange={(value) =>
                      setNewGoal({ ...newGoal, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {goalCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    onValueChange={(value: "High" | "Medium" | "Low") =>
                      setNewGoal({ ...newGoal, priority: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Medium" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="deadline">Target Date</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, deadline: e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="monthly">Monthly Contribution (₹)</Label>
                  <Input
                    id="monthly"
                    type="number"
                    value={newGoal.monthlyContribution}
                    onChange={(e) =>
                      setNewGoal({
                        ...newGoal,
                        monthlyContribution: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="25000"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    (setIsAddingGoal(false),
                      setIsEditMode(false),
                      setNewGoal({}));
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleAddGoal}>
                  {" "}
                  {isEditMode ? "update goal" : "Add Goal"}{" "}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals List */}
      <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-6">
        {goals.map((goal, index) => {
          const progress = calculateProgress(goal.current, goal.target);
          const monthsToGoal = calculateMonthsToGoal(
            goal.current,
            goal.target,
            goal.monthlyContribution
          );
          const isCompleted = goal.current >= goal.target;

          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                className={`${isCompleted ? "ring-2 ring-green-200 bg-green-50" : ""}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg flex items-center">
                        {goal.title}
                        {isCompleted && (
                          <CheckCircle className="h-5 w-5 text-green-600 ml-2" />
                        )}
                      </CardTitle>
                      <CardDescription>{goal.category}</CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={priorityColors[goal.priority]}>
                        {goal.priority}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handelEditSet(goal)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Progress</span>
                      <span className="font-medium">
                        {progress.toFixed(1)}%
                      </span>
                    </div>
                    <Progress
                      value={progress}
                      className={`h-3 ${isCompleted ? "bg-green-200" : ""}`}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>{formatCurrency(goal.current)}</span>
                      <span>{formatCurrency(goal.target)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Target Date</p>
                      <p className="font-medium">
                        {new Date(goal.deadline).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Monthly SIP</p>
                      <p className="font-medium">
                        {formatCurrency(goal.monthlyContribution)}
                      </p>
                    </div>
                  </div>

                  {!isCompleted && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <Calendar className="h-4 w-4 inline mr-1" />
                        {monthsToGoal === Infinity
                          ? "Add monthly contribution to calculate timeline"
                          : `${monthsToGoal} months to reach your goal`}
                      </p>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" className="flex-1">
                          Update Progress
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Update Goal Progress</DialogTitle>
                          <DialogDescription>
                            Add money to {goal.title}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="amount">Amount to Add (₹)</Label>
                            <Input
                              id="amount"
                              type="number"
                              placeholder="10000"
                              onKeyPress={(e) => {
                                if (e.key === "Enter") {
                                  const amount = parseFloat(
                                    (e.target as HTMLInputElement).value
                                  );
                                  if (amount > 0) {
                                    handleUpdateProgress(goal.id, amount);
                                  }
                                }
                              }}
                            />
                          </div>
                          <Button
                            onClick={(e) => {
                              const input =
                                e.currentTarget.parentElement?.querySelector(
                                  "input"
                                );
                              const amount = parseFloat(input?.value || "0");
                              if (amount > 0) {
                                handleUpdateProgress(goal.id, amount);
                              }
                            }}
                            className="w-full"
                          >
                            Add Amount
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toast.info("🔥 coming soon..")}
                    >
                      <TrendingUp className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {goals.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No goals yet
          </h3>
          <p className="text-gray-600 mb-4">
            Start by adding your first financial goal
          </p>
          <Button onClick={() => setIsAddingGoal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Goal
          </Button>
        </motion.div>
      )}
    </div>
  );
}
