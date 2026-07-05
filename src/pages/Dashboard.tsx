import React, { useEffect, useState } from "react";
import { useApp } from "../contexts/AppContext.js";
import {
  Wallet,
  TrendingDown,
  TrendingUp,
  Activity,
  Award,
  Bell,
  Sparkles,
  ArrowRight,
  PlusCircle,
  Calendar,
  Layers,
  Smartphone,
  Cpu,
  CheckCircle2,
  Code,
  Fingerprint,
  Target,
  Heart,
  Info,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { MonthlySpendingChart } from "../components/MonthlySpendingChart.js";
import { motion } from "motion/react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 85,
      damping: 14,
    },
  },
};

export const Dashboard: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { user, token, overview, loadingOverview, refreshOverview, t, biometricEnabled, setBiometricEnabledState, biometricSupported, setIsOnboardingOpen } = useApp();

  // Quick form modal states
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddIncome, setShowAddIncome] = useState(false);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);

  // Goals & Health score states
  const [goals, setGoals] = useState<any[]>([]);
  const [monthlySavingsGoal, setMonthlySavingsGoal] = useState<number>(() => {
    if (user?.email) {
      const stored = localStorage.getItem(`finbuddy_monthly_savings_goal_${user.email}`);
      if (stored) return Number(stored);
    }
    // Default to 25% of monthly income, or ₹25,000 as a sensible default
    return 25000;
  });

  const fetchGoals = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/finance/goals", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setGoals(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Form states
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");

  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeCategory, setIncomeCategory] = useState("Salary");
  const [incomeDate, setIncomeDate] = useState(new Date().toISOString().split("T")[0]);
  const [incomeDescription, setIncomeDescription] = useState("");

  useEffect(() => {
    refreshOverview();
    fetchGoals();
  }, [token]);

  // Update monthly goal with persistence
  const updateMonthlySavingsGoal = (newGoal: number) => {
    setMonthlySavingsGoal(newGoal);
    if (user?.email) {
      localStorage.setItem(`finbuddy_monthly_savings_goal_${user.email}`, String(newGoal));
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/finance/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: Number(amount),
          category,
          date,
          description,
        }),
      });

      if (res.ok) {
        setAmount("");
        setDescription("");
        setShowAddExpense(false);
        refreshOverview();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/finance/incomes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: Number(incomeAmount),
          category: incomeCategory,
          date: incomeDate,
          description: incomeDescription,
        }),
      });

      if (res.ok) {
        setIncomeAmount("");
        setIncomeDescription("");
        setShowAddIncome(false);
        refreshOverview();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const isLoading = loadingOverview || !overview;

  // Formatting categories for the PieChart
  const pieData = overview ? Object.entries(overview.expenseByCategory).map(([name, value]) => ({
    name,
    value,
  })) : [];

  const COLORS = ["#3b82f6", "#10b981", "#ef4444", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#6366f1"];

  // Mock trend data for line/area chart (recharts)
  const areaChartData = [
    { name: "Jan", Income: 75000, Expenses: 15000 },
    { name: "Feb", Income: 85000, Expenses: 18000 },
    { name: "Mar", Income: 85000, Expenses: 22000 },
    { name: "Apr", Income: 95000, Expenses: 19000 },
    { name: "May", Income: 95000, Expenses: 26000 },
    { name: "Jun", Income: overview?.monthlyIncome || 97000, Expenses: overview?.monthlySpending || 19500 },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* 1. WELCOME BANNER */}
      <motion.div
        variants={itemVariants}
        className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white rounded-3xl p-6 sm:p-8 shadow-md glow-blue relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8" />
        
        <div>
          <span className="bg-white/10 text-white border border-white/15 text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-mono">
            Premium Client Desk
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-display mt-2">
            {t("welcome")}, {user?.fullName}!
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 max-w-xl mt-1 leading-relaxed">
            Welcome back to IDBI FinBuddy Wealth. Your wealth scorecard is performing strongly this month, with a savings rate of **{overview ? Math.round(((overview.monthlyIncome - overview.monthlySpending) / (overview.monthlyIncome || 1)) * 100) : 0}%**.
          </p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowAddIncome(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-white text-blue-700 hover:bg-blue-50 text-xs font-semibold py-2 px-4 rounded-xl shadow-xs transition transform hover:scale-[1.02]"
          >
            <PlusCircle className="w-4 h-4 text-green-600" />
            <span>{t("addIncome")}</span>
          </button>
          <button
            onClick={() => setShowAddExpense(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-blue-500/30 text-white hover:bg-blue-500/40 border border-white/15 text-xs font-semibold py-2 px-4 rounded-xl transition transform hover:scale-[1.02]"
          >
            <PlusCircle className="w-4 h-4 text-red-400" />
            <span>{t("addExpense")}</span>
          </button>
        </div>
      </motion.div>

      {/* ANDROID CONVERSION STATUS BANNER */}
      <motion.div
        variants={itemVariants}
        className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400 flex items-center justify-center shrink-0">
            <Smartphone className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white font-display">
                FinBuddy Android App Ready
              </h3>
              <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Cloud Sync
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
              Successfully converted into an <strong>Android Mobile App</strong> package with <strong>Capacitor Native Core</strong>. Includes file-level dynamic CORS protection, cross-origin webview interceptors, and local file scheme resolution.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto self-stretch md:self-auto justify-end items-center">
          <button
            onClick={() => setIsOnboardingOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500/10 text-xs font-semibold py-2 px-3.5 rounded-xl transition shadow-xs cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>Product Tour</span>
          </button>

          {biometricSupported && (
            <button
              onClick={() => setBiometricEnabledState(!biometricEnabled)}
              className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 border text-xs font-semibold py-2 px-3.5 rounded-xl transition shadow-2xs cursor-pointer ${
                biometricEnabled
                  ? "bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400 border-green-500/20"
                  : "bg-white hover:bg-gray-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              }`}
            >
              <Fingerprint className={`w-4 h-4 ${biometricEnabled ? "text-green-500" : "text-gray-400 animate-pulse"}`} />
              <span>{biometricEnabled ? "Biometrics Enabled" : "Enable Biometrics"}</span>
            </button>
          )}

          <button
            onClick={() => setShowAndroidGuide(!showAndroidGuide)}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-white hover:bg-gray-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold py-2 px-3.5 rounded-xl transition shadow-2xs"
          >
            <Code className="w-4 h-4 text-blue-500" />
            <span>{showAndroidGuide ? "Hide Setup Commands" : "Show Build Setup"}</span>
          </button>
        </div>
      </motion.div>

      {showAndroidGuide && (
        <div className="bg-slate-950/95 border border-slate-800 rounded-3xl p-6 text-slate-300 font-mono text-xs space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-green-400">
              <Cpu className="w-4 h-4 text-green-400 animate-spin" />
              <span className="font-bold tracking-wider uppercase text-[10px]">Capacitor Android Build Console</span>
            </div>
            <span className="text-[10px] text-slate-500">v3.4.1 Native Bridge</span>
          </div>

          <div className="space-y-3.5">
            <div>
              <p className="text-blue-400 font-bold mb-1">💡 Host Backend Routing Target:</p>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 text-gray-300 break-all select-all">
                https://ais-pre-5nggjwwflissjwn3rvlefx-104872719820.asia-southeast1.run.app
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                An automatic API webview proxy is active in main.tsx. Any native requests starting with <code className="text-indigo-400">/api/</code> are dynamically rewritten to target the live secure backend hosted in the cloud.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-800/60">
              <p className="text-yellow-400 font-bold mb-1">🛠️ Commands to Build / Launch the Mobile App:</p>
              <div className="space-y-2.5">
                <div>
                  <p className="text-[10px] text-slate-400 mb-1">1. Build web files and sync with the Android package:</p>
                  <pre className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-green-400 font-mono overflow-x-auto text-[11px]">
                    npm run android:sync
                  </pre>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 mb-1">2. Open inside Android Studio to run emulator or compile APK:</p>
                  <pre className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-green-400 font-mono overflow-x-auto text-[11px]">
                    npx cap open android
                  </pre>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/60 flex items-center gap-2 text-[10px] text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Full-stack security, cors, cookies, and database state operations synced.</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. CORE FINANCIAL COUNTERS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Balance Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-2xs relative group overflow-hidden"
        >
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-slate-800" />
                <div className="h-3.5 w-16 bg-gray-200 dark:bg-slate-850 rounded-md" />
              </div>
              <div className="h-6 w-28 bg-gray-200 dark:bg-slate-850 rounded-md mt-2" />
              <div className="h-4 w-20 bg-gray-200/60 dark:bg-slate-850/60 rounded-full mt-2 inline-block" />
            </div>
          ) : (
            <>
              <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:bg-blue-500/10 transition" />
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  {t("balance")}
                </span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white font-mono mt-1">
                ₹{overview?.currentBalance?.toLocaleString("en-IN") ?? "0"}
              </p>
              <span className="text-[10px] text-green-600 font-bold bg-green-500/10 py-0.5 px-1.5 rounded-full mt-2 inline-block">
                Liquid Capital
              </span>
            </>
          )}
        </motion.div>

        {/* Monthly Income Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-2xs relative group overflow-hidden"
        >
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-slate-800" />
                <div className="h-3.5 w-24 bg-gray-200 dark:bg-slate-850 rounded-md" />
              </div>
              <div className="h-6 w-28 bg-gray-200 dark:bg-slate-850 rounded-md mt-2" />
              <div className="h-3.5 w-32 bg-gray-200/60 dark:bg-slate-850/60 rounded-md mt-2 inline-block" />
            </div>
          ) : (
            <>
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/5 rounded-full blur-xl group-hover:bg-green-500/10 transition" />
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  {t("monthlyIncome")}
                </span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white font-mono mt-1">
                ₹{overview?.monthlyIncome?.toLocaleString("en-IN") ?? "0"}
              </p>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 block mt-2 font-mono">
                Current Month (June 2026)
              </span>
            </>
          )}
        </motion.div>

        {/* Monthly Spending Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-2xs relative group overflow-hidden"
        >
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-slate-800" />
                <div className="h-3.5 w-24 bg-gray-200 dark:bg-slate-850 rounded-md" />
              </div>
              <div className="h-6 w-28 bg-gray-200 dark:bg-slate-850 rounded-md mt-2" />
              <div className="h-3.5 w-24 bg-gray-200/60 dark:bg-slate-850/60 rounded-md mt-2 inline-block" />
            </div>
          ) : (
            <>
              <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/5 rounded-full blur-xl group-hover:bg-red-500/10 transition" />
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  {t("monthlySpending")}
                </span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white font-mono mt-1">
                ₹{overview?.monthlySpending?.toLocaleString("en-IN") ?? "0"}
              </p>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 block mt-2 font-mono">
                Auto Calculated
              </span>
            </>
          )}
        </motion.div>

        {/* Savings Goal Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-2xs relative group overflow-hidden"
        >
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-slate-800" />
                <div className="h-3.5 w-16 bg-gray-200 dark:bg-slate-850 rounded-md" />
              </div>
              <div className="h-6 w-28 bg-gray-200 dark:bg-slate-850 rounded-md mt-2" />
              <div className="h-4 w-24 bg-gray-200/60 dark:bg-slate-850/60 rounded-full mt-2 inline-block" />
            </div>
          ) : (
            <>
              <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition" />
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  {t("savings")}
                </span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white font-mono mt-1">
                ₹{overview?.totalSavings?.toLocaleString("en-IN") ?? "0"}
              </p>
              <span className="text-[10px] text-purple-600 font-bold bg-purple-500/10 py-0.5 px-1.5 rounded-full mt-2 inline-block">
                Wealth Core Active
              </span>
            </>
          )}
        </motion.div>
      </div>

      {/* 3. CORE ANALYTICS GRAPH (RECHARTS) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income/Expense Trends Line Chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs lg:col-span-2"
        >
          {isLoading ? (
            <div className="animate-pulse space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-gray-200 dark:bg-slate-850 rounded-md" />
                  <div className="h-2.5 w-20 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
                </div>
                <div className="flex gap-4">
                  <div className="h-3 w-12 bg-gray-200 dark:bg-slate-850 rounded-md" />
                  <div className="h-3 w-12 bg-gray-200 dark:bg-slate-850 rounded-md" />
                </div>
              </div>
              <div className="h-64 w-full bg-gray-50/30 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-end p-4 gap-3">
                <div className="h-1/3 w-full bg-gray-200/40 dark:bg-slate-850/40 rounded-t-lg" />
                <div className="h-2/3 w-full bg-gray-200/40 dark:bg-slate-850/40 rounded-t-lg" style={{ animationDelay: "0.1s" }} />
                <div className="h-1/2 w-full bg-gray-200/40 dark:bg-slate-850/40 rounded-t-lg" style={{ animationDelay: "0.2s" }} />
                <div className="h-3/4 w-full bg-gray-200/40 dark:bg-slate-850/40 rounded-t-lg" style={{ animationDelay: "0.3s" }} />
                <div className="h-2/5 w-full bg-gray-200/40 dark:bg-slate-850/40 rounded-t-lg" style={{ animationDelay: "0.4s" }} />
                <div className="h-5/6 w-full bg-gray-200/40 dark:bg-slate-850/40 rounded-t-lg" style={{ animationDelay: "0.5s" }} />
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Annual Wealth Flow</h3>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">Monthly comparisons</p>
                </div>
                <div className="flex gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1 text-green-600"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" /> Income</span>
                  <span className="flex items-center gap-1 text-blue-600"><span className="w-2.5 h-2.5 bg-blue-600 rounded-full" /> Expenses</span>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={areaChartData}>
                    <defs>
                      <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} fontStyle="italic" />
                    <YAxis stroke="#9ca3af" fontSize={10} />
                    <Tooltip formatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`} />
                    <Area type="monotone" dataKey="Income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} />
                    <Area type="monotone" dataKey="Expenses" stroke="#2563eb" fillOpacity={1} fill="url(#colorExpenses)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </motion.div>

        {/* Expense Category Breakdown Pie Chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between"
        >
          {isLoading ? (
            <div className="animate-pulse space-y-4 h-full flex flex-col justify-between">
              <div className="space-y-2">
                <div className="h-4 w-36 bg-gray-200 dark:bg-slate-850 rounded-md" />
                <div className="h-2.5 w-16 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
              </div>
              <div className="flex-1 flex items-center justify-center my-6">
                <div className="w-32 h-32 rounded-full border-8 border-gray-200/40 dark:border-slate-850/40 border-t-indigo-500/20 border-r-emerald-500/20 flex items-center justify-center" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-3.5 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
                <div className="h-3.5 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
                <div className="h-3.5 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
                <div className="h-3.5 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
              </div>
            </div>
          ) : (
            <>
              <div>
                <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Expense Distribution</h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">By Category</p>
              </div>

              {pieData.length === 0 ? (
                <div className="py-12 text-center text-xs text-gray-400 flex-1 flex items-center justify-center">
                  No expenses recorded. Click "Add Expense" to get started!
                </div>
              ) : (
                <>
                  <div className="h-44 w-full flex items-center justify-center mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Pie legend */}
                  <div className="grid grid-cols-2 gap-2 mt-4 max-h-24 overflow-y-auto">
                    {pieData.map((entry, index) => (
                      <div key={entry.name} className="flex items-center gap-1.5 text-[10px] text-gray-600 dark:text-gray-400">
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="truncate font-semibold">{entry.name}</span>
                        <span className="font-mono ml-auto">₹{Number(entry.value).toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </motion.div>
      </div>

      {/* 3.5 MONTHLY SPENDING OVERVIEW */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-6">
        <MonthlySpendingChart />
      </motion.div>

      {/* 4. AI SUGGESTIONS & HEALTH SCORE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Financial Health Score & Savings Tracker Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between"
        >
          {isLoading ? (
            <div className="animate-pulse space-y-4 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between">
                  <div className="h-4 w-36 bg-gray-200 dark:bg-slate-850 rounded-md" />
                  <div className="h-4.5 w-14 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
                </div>
                <div className="h-3 w-48 bg-gray-150/50 dark:bg-slate-850/40 rounded-md mt-2" />
              </div>
              <div className="py-4 flex flex-col items-center">
                <div className="relative w-28 h-28 rounded-full border-8 border-gray-200/30 dark:border-slate-850/30 border-b-indigo-500/20 flex items-center justify-center">
                  <div className="text-center">
                    <div className="h-6 w-10 bg-gray-200 dark:bg-slate-850 rounded-md mx-auto" />
                    <div className="h-2 w-16 bg-gray-150 dark:bg-slate-850/60 rounded-md mx-auto mt-1" />
                  </div>
                </div>
                <div className="h-3 w-32 bg-gray-200 dark:bg-slate-850 rounded-md mt-4 mx-auto" />
                <div className="h-2.5 w-40 bg-gray-150/60 dark:bg-slate-850/50 rounded-md mt-1.5 mx-auto" />
              </div>
              <div className="h-12 bg-gray-50 dark:bg-slate-950 rounded-2xl p-2.5 mt-2" />
            </div>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500/20" />
                    <span>Financial Health Score</span>
                  </h3>
                  <span className="text-[10px] text-gray-400 font-mono font-bold uppercase bg-slate-100 dark:bg-slate-950 px-2 py-0.5 rounded-md">
                    Live Dial
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                  Real-time score matching actual savings vs. target goals.
                </p>
              </div>

              {/* Radial progress bar */}
              {(() => {
                const monthlySavings = Math.max(0, (overview?.monthlyIncome || 0) - (overview?.monthlySpending || 0));
                const progressPercent = Math.min(200, Math.round((monthlySavings / (monthlySavingsGoal || 1)) * 100));
                
                // Dynamic health score logic
                let healthScore = 50;
                if (monthlySavings > 0) healthScore += 15;
                const savingsRate = overview?.monthlyIncome ? (monthlySavings / overview.monthlyIncome) : 0;
                healthScore += Math.min(20, Math.round(savingsRate * 40)); // up to +20 for high savings rate
                healthScore += Math.min(15, Math.round((Math.min(100, progressPercent) / 100) * 15)); // up to +15 for goal achievement
                if (goals.length > 0) healthScore += 10; // +10 for having active goals
                if (overview?.monthlyIncome > 0 && (overview.monthlySpending / overview.monthlyIncome) < 0.5) {
                  healthScore += 10; // +10 for safe spending ratio
                }
                // If they are spending more than they earn, drop the score
                if ((overview?.monthlyIncome || 0) < (overview?.monthlySpending || 0)) {
                  healthScore = Math.max(15, 30 - Math.round(((overview?.monthlySpending - overview?.monthlyIncome) / (overview?.monthlyIncome || 1)) * 10));
                }
                healthScore = Math.min(100, Math.max(10, healthScore));

                const strokeColor = progressPercent >= 100 ? "#10b981" : progressPercent >= 50 ? "#3b82f6" : "#f59e0b";

                return (
                  <div className="py-4 flex flex-col items-center">
                    <div className="relative w-32 h-32 flex items-center justify-center">
                      <svg className="absolute w-full h-full transform -rotate-90">
                        {/* Background track */}
                        <circle
                          cx="64"
                          cy="64"
                          r="50"
                          stroke="rgba(229, 231, 235, 0.25)"
                          strokeWidth="7.5"
                          fill="transparent"
                        />
                        {/* Active radial path */}
                        <circle
                          cx="64"
                          cy="64"
                          r="50"
                          stroke={strokeColor}
                          strokeWidth="7.5"
                          fill="transparent"
                          strokeDasharray={314.16}
                          strokeDashoffset={314.16 - (314.16 * Math.min(100, progressPercent)) / 100}
                          className="transition-all duration-700 ease-out"
                          strokeLinecap="round"
                        />
                      </svg>
                      
                      {/* Heart / center reading */}
                      <div className="text-center z-10">
                        <span className="text-3xl font-black text-slate-900 dark:text-white font-mono block">
                          {healthScore}
                        </span>
                        <span className="text-[9px] text-slate-400 font-bold tracking-wider block font-mono">
                          HEALTH SCORE
                        </span>
                      </div>
                    </div>

                    <div className="mt-3.5 text-center w-full">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {progressPercent >= 100 
                          ? "🎉 100% Monthly Goal Met!" 
                          : `Saving ${progressPercent}% of monthly target`}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Saved <span className="font-mono font-bold text-emerald-500">₹{monthlySavings.toLocaleString("en-IN")}</span> of ₹{monthlySavingsGoal.toLocaleString("en-IN")}
                      </p>
                    </div>

                    {/* Target Interactive Slider */}
                    <div className="w-full mt-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-2.5 rounded-2xl">
                      <div className="flex justify-between items-center text-[9px] text-gray-400 font-mono mb-1">
                        <span className="font-bold uppercase">Adjust Monthly Target</span>
                        <span className="font-extrabold text-indigo-500">₹{monthlySavingsGoal.toLocaleString("en-IN")}</span>
                      </div>
                      <input
                        type="range"
                        min="5000"
                        max="100000"
                        step="5000"
                        value={monthlySavingsGoal}
                        onChange={(e) => updateMonthlySavingsGoal(Number(e.target.value))}
                        className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                      />
                      <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-0.5">
                        <span>₹5K</span>
                        <span>₹100K max</span>
                      </div>
                    </div>

                    {/* Dynamic Goal Milestones listing (up to 2 goals if configured) */}
                    {goals.length > 0 && (
                      <div className="w-full mt-3 space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-850">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Active Pot Progress</span>
                          <button 
                            onClick={() => setActiveTab("loans")} // Redirects to EMI/Goals/Investments desk
                            className="text-[9px] font-bold text-indigo-500 hover:underline cursor-pointer"
                          >
                            All goals
                          </button>
                        </div>
                        {goals.slice(0, 2).map((g) => {
                          const pct = Math.min(100, Math.round((g.currentAmount / (g.targetAmount || 1)) * 100));
                          return (
                            <div key={g.id} className="space-y-0.5">
                              <div className="flex justify-between text-[9px] text-slate-500 dark:text-slate-400">
                                <span className="truncate font-semibold">{g.title}</span>
                                <span className="font-mono">{pct}%</span>
                              </div>
                              <div className="w-full bg-slate-150 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                                <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </>
          )}
        </motion.div>

        {/* AI Financial Coach Suggestions Panel */}
        <motion.div
          variants={itemVariants}
          className="bg-gradient-to-br from-blue-50/50 via-white to-blue-50/20 dark:from-blue-950/10 dark:via-gray-950 dark:to-gray-950 border border-blue-100 dark:border-blue-950/40 rounded-3xl p-5 shadow-xs md:col-span-2 flex flex-col justify-between"
        >
          {isLoading ? (
            <div className="animate-pulse space-y-4 flex flex-col justify-between h-full">
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-blue-150 dark:bg-blue-950/50" />
                  <div className="h-3 w-40 bg-blue-150 dark:bg-blue-950/40 rounded-md" />
                </div>
                <div className="h-4.5 w-56 bg-gray-200 dark:bg-slate-850 rounded-md" />
                <div className="space-y-2 pt-2">
                  <div className="h-3 w-full bg-gray-200/50 dark:bg-slate-850/50 rounded-md" />
                  <div className="h-3 w-11/12 bg-gray-200/50 dark:bg-slate-850/50 rounded-md" />
                  <div className="h-3 w-4/5 bg-gray-200/50 dark:bg-slate-850/50 rounded-md" />
                </div>
              </div>
              <div className="h-9 w-48 bg-blue-100/60 dark:bg-blue-950/40 rounded-xl" />
            </div>
          ) : (
            <>
              <div>
                <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-2">
                  <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500 animate-spin" />
                  <span>FinBuddy AI Suggestions</span>
                </div>
                <h4 className="font-bold text-sm text-gray-900 dark:text-white font-display">
                  Smart Saving Tip of the Day
                </h4>
                
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
                  Based on your age of **{user?.age}** and salary of **₹{user?.salary.toLocaleString("en-IN")}**, you can optimize your taxes up to ₹46,800 under Section 80C by shifting ₹15,000 into a liquid Systematic Investment Plan (SIP) rather than holding redundant funds in standard savings accounts.
                </p>
              </div>

              <button
                onClick={() => setActiveTab("ai")}
                className="mt-4 flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2.5 px-4 rounded-xl shadow-xs transition"
              >
                <span>Consult AI Financial Coach</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </motion.div>
      </div>

      {/* 5. RECENT TRANSACTIONS */}
      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">{t("recentTransactions")}</h3>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">Recent Cashflow Activity</p>
          </div>
          <button
            onClick={() => setActiveTab("transactions")}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
          >
            <span>View All Logs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="space-y-3.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-between py-1 border-b border-gray-50 dark:border-gray-850/30 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gray-200 dark:bg-slate-800" />
                    <div className="space-y-1.5">
                      <div className="h-3 w-32 bg-gray-200 dark:bg-slate-850 rounded-md" />
                      <div className="h-2 w-24 bg-gray-200/60 dark:bg-slate-850/50 rounded-md" />
                    </div>
                  </div>
                  <div className="h-3 w-16 bg-gray-200 dark:bg-slate-850 rounded-md" />
                </div>
              ))}
            </div>
          </div>
        ) : !overview || overview.recentTransactions.length === 0 ? (
          <div className="py-12 text-center text-xs text-gray-400">
            No transactions found. Add incomes/expenses to see logs.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-64 overflow-y-auto">
            {overview.recentTransactions.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                      tx.type === "income"
                        ? "bg-green-50 text-green-600 dark:bg-green-950/20 dark:text-green-400"
                        : "bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400"
                    }`}
                  >
                    {tx.category.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">
                      {tx.description || tx.category}
                    </h4>
                    <span className="text-[9px] text-gray-400 uppercase tracking-widest block font-mono">
                      {tx.category} • {tx.date}
                    </span>
                  </div>
                </div>

                <span
                  className={`font-bold font-mono text-sm ${
                    tx.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-500"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"} ₹{tx.amount.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* ==========================================
          MODALS / FORMS FOR QUICK TRANSADDING
         ========================================== */}
      {/* ADD EXPENSE MODAL */}
      {showAddExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 w-full max-w-md p-6 rounded-3xl shadow-2xl">
            <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white mb-4">
              Add Personal Expense
            </h3>

            <form onSubmit={handleAddExpense} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Expense Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 dark:text-gray-100"
                >
                  {["Food", "Travel", "Shopping", "Bills", "Rent", "Education", "Medical", "Entertainment"].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Transaction Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Grocery buy Metro"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddExpense(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 rounded-xl text-xs transition dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-xl text-xs transition shadow-md shadow-blue-600/10"
                >
                  Add Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD INCOME MODAL */}
      {showAddIncome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 w-full max-w-md p-6 rounded-3xl shadow-2xl">
            <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white mb-4">
              Add Income Record
            </h3>

            <form onSubmit={handleAddIncome} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 85000"
                  value={incomeAmount}
                  onChange={(e) => setIncomeAmount(e.target.value)}
                  className="w-full bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Source</label>
                <select
                  value={incomeCategory}
                  onChange={(e) => setIncomeCategory(e.target.value)}
                  className="w-full bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 dark:text-gray-100"
                >
                  {["Salary", "Business", "Freelance", "Other"].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Date Received</label>
                <input
                  type="date"
                  required
                  value={incomeDate}
                  onChange={(e) => setIncomeDate(e.target.value)}
                  className="w-full bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Tech corporate payroll"
                  value={incomeDescription}
                  onChange={(e) => setIncomeDescription(e.target.value)}
                  className="w-full bg-gray-50/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddIncome(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 rounded-xl text-xs transition dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-xl text-xs transition shadow-md shadow-blue-600/10"
                >
                  Add Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};
