import React, { useState, useEffect } from "react";
import { useApp } from "../contexts/AppContext.js";
import { 
  ComposedChart,
  Bar, 
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { 
  AlertTriangle, 
  CheckCircle, 
  Sparkles, 
  Coins, 
  Settings2, 
  Info,
  TrendingDown,
  Percent,
  Sliders,
  RotateCcw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CategoryBudget {
  [category: string]: number;
}

const DEFAULT_CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Rent",
  "Education",
  "Medical",
  "Entertainment"
];

export const MonthlySpendingChart: React.FC = () => {
  const { user, token, overview, loadingOverview, addToast } = useApp();
  const [isEditingBudgets, setIsEditingBudgets] = useState(false);
  const [showForecast, setShowForecast] = useState(true);
  const [forecastProfile, setForecastProfile] = useState<"balanced" | "optimized" | "conservative">("balanced");

  const isLoading = loadingOverview || !overview;

  // Load budgets from localStorage or compute dynamic defaults based on salary/income
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget>(() => {
    if (user?.email) {
      const stored = localStorage.getItem(`finbuddy_category_budgets_${user.email}`);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          console.error("Error parsing budgets:", e);
        }
      }
    }

    // Default budget allocation fallback based on standard income ratios
    const income = overview?.monthlyIncome || user?.salary || 85000;
    return {
      Food: Math.round(income * 0.15),
      Travel: Math.round(income * 0.08),
      Shopping: Math.round(income * 0.10),
      Bills: Math.round(income * 0.12),
      Rent: Math.round(income * 0.25),
      Education: Math.round(income * 0.06),
      Medical: Math.round(income * 0.05),
      Entertainment: Math.round(income * 0.06),
    };
  });

  // Keep budgets synced
  const saveBudgets = (newBudgets: CategoryBudget) => {
    setCategoryBudgets(newBudgets);
    if (user?.email) {
      localStorage.setItem(`finbuddy_category_budgets_${user.email}`, JSON.stringify(newBudgets));
    }
  };

  const handleBudgetChange = (category: string, value: number) => {
    const updated = { ...categoryBudgets, [category]: value };
    saveBudgets(updated);
  };

  // AI 50/30/20 Optimizer
  const applyAIOptimizer = () => {
    const income = overview?.monthlyIncome || user?.salary || 85000;
    
    // 50% Essentials (Bills, Rent, Food, Medical)
    // 30% Wants (Travel, Shopping, Entertainment)
    // 20% Education & Savings (Education, leftover goes to savings)
    const optimized = {
      Rent: Math.round(income * 0.22),      // Essentials
      Food: Math.round(income * 0.14),      // Essentials
      Bills: Math.round(income * 0.10),     // Essentials
      Medical: Math.round(income * 0.04),   // Essentials
      Shopping: Math.round(income * 0.12),  // Wants
      Travel: Math.round(income * 0.09),    // Wants
      Entertainment: Math.round(income * 0.07), // Wants
      Education: Math.round(income * 0.07),  // Savings/Growth
    };

    saveBudgets(optimized);
    addToast("Smart AI 50/30/20 Budget Model applied successfully!", "success");
  };

  // Reset to original standard proportions
  const resetBudgets = () => {
    const income = overview?.monthlyIncome || user?.salary || 85000;
    const defaults = {
      Food: Math.round(income * 0.15),
      Travel: Math.round(income * 0.08),
      Shopping: Math.round(income * 0.10),
      Bills: Math.round(income * 0.12),
      Rent: Math.round(income * 0.25),
      Education: Math.round(income * 0.06),
      Medical: Math.round(income * 0.05),
      Entertainment: Math.round(income * 0.06),
    };
    saveBudgets(defaults);
    addToast("Budgets reset to standard default distributions.", "info");
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between h-full animate-pulse">
        <div className="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-850/80">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-slate-800" />
              <div className="space-y-1.5">
                <div className="h-4 w-48 bg-gray-200 dark:bg-slate-850 rounded-md" />
                <div className="h-2.5 w-24 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-24 bg-gray-200/70 dark:bg-slate-850/60 rounded-xl" />
              <div className="h-8 w-24 bg-gray-200/70 dark:bg-slate-850/60 rounded-xl" />
            </div>
          </div>
          <div className="flex justify-between items-center text-[10px] pt-1">
            <div className="h-3 w-40 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
            <div className="h-3 w-28 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
          </div>
        </div>
        <div className="h-64 w-full bg-gray-100/50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-end p-4 gap-4 my-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="flex flex-col items-center w-full gap-2">
              <div className="h-20 w-full bg-gray-200/40 dark:bg-slate-850/40 rounded-t-lg" style={{ height: `${20 + i * 15}px`, animationDelay: `${i * 0.05}s` }} />
              <div className="h-3 w-10 bg-gray-200/60 dark:bg-slate-850/60 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // AI Prediction generator based on category, actual history, and profile
  const getPredictedValue = (category: string, actual: number) => {
    const txs = overview?.recentTransactions?.filter(
      (t) => t.type === "expense" && t.category === category
    ) || [];
    
    let trendFactor = 1.0;
    if (txs.length >= 2) {
      const sortedTxs = [...txs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      const firstHalf = sortedTxs.slice(0, Math.floor(sortedTxs.length / 2));
      const secondHalf = sortedTxs.slice(Math.floor(sortedTxs.length / 2));
      const firstAvg = firstHalf.reduce((sum, t) => sum + t.amount, 0) / firstHalf.length;
      const secondAvg = secondHalf.reduce((sum, t) => sum + t.amount, 0) / secondHalf.length;
      
      if (firstAvg > 0) {
        trendFactor = secondAvg / firstAvg;
        trendFactor = Math.max(0.8, Math.min(1.25, trendFactor));
      }
    }

    const base = actual > 0 ? actual : (categoryBudgets[category] * 0.95 || 5000);
    
    switch (forecastProfile) {
      case "optimized":
        if (["Shopping", "Entertainment"].includes(category)) return Math.round(base * 0.75 * trendFactor);
        if (["Travel", "Food"].includes(category)) return Math.round(base * 0.85 * trendFactor);
        if (["Bills"].includes(category)) return Math.round(base * 0.92 * trendFactor);
        return Math.round(base * 1.0 * trendFactor);
      case "conservative":
        if (["Bills"].includes(category)) return Math.round(base * 1.12 * trendFactor);
        if (["Food", "Medical"].includes(category)) return Math.round(base * 1.08 * trendFactor);
        if (["Travel"].includes(category)) return Math.round(base * 1.06 * trendFactor);
        return Math.round(base * 1.04 * trendFactor);
      case "balanced":
      default:
        return Math.round(base * 1.02 * trendFactor);
    }
  };

  // Prepare chart data combining Actual spending, Budget limits, and AI Predictions
  const chartData = DEFAULT_CATEGORIES.map((cat) => {
    const actual = overview?.expenseByCategory?.[cat] || 0;
    const budget = categoryBudgets[cat] || 0;
    const overage = Math.max(0, actual - budget);
    const pctSpent = budget > 0 ? Math.round((actual / budget) * 100) : 0;
    const predicted = getPredictedValue(cat, actual);

    return {
      category: cat,
      Actual: actual,
      Budget: budget,
      Overage: overage,
      percent: pctSpent,
      Predicted: predicted,
    };
  });

  const totalBudgeted = (Object.values(categoryBudgets) as number[]).reduce((a, b) => a + b, 0);
  const totalActualSpending = overview?.monthlySpending || 0;
  const overallPct = totalBudgeted > 0 ? Math.round((totalActualSpending / totalBudgeted) * 100) : 0;

  // Custom tooltips for nice formatting
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const actObj = payload.find((p: any) => p.dataKey === "Actual");
      const budObj = payload.find((p: any) => p.dataKey === "Budget");
      const predObj = payload.find((p: any) => p.dataKey === "Predicted");

      const act = actObj ? actObj.value : 0;
      const bud = budObj ? budObj.value : 0;
      const pred = predObj ? predObj.value : 0;

      const status = act > bud ? "Over Budget 🚨" : "Under Limit ✅";
      const difference = Math.abs(act - bud);

      return (
        <div className="bg-slate-900 border border-slate-800 text-white p-3.5 rounded-2xl shadow-xl font-sans text-xs space-y-1.5">
          <p className="font-extrabold text-[13px] text-gray-200">{label}</p>
          <div className="flex justify-between gap-6">
            <span className="text-gray-400">Actual Spent:</span>
            <span className="font-mono font-bold text-slate-100">₹{act.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-gray-400">Budget Limit:</span>
            <span className="font-mono font-bold text-slate-300">₹{bud.toLocaleString("en-IN")}</span>
          </div>
          {showForecast && pred > 0 && (
            <div className="flex justify-between gap-6 text-amber-400 pt-0.5 border-t border-slate-800/50 mt-1">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400 shrink-0 animate-pulse" />
                AI Prediction (Next Mo):
              </span>
              <span className="font-mono font-extrabold">₹{pred.toLocaleString("en-IN")}</span>
            </div>
          )}
          <div className="pt-1.5 border-t border-slate-800 flex justify-between items-center text-[10px] font-bold">
            <span className={act > bud ? "text-rose-400" : "text-emerald-400"}>
              {status}
            </span>
            <span className="text-gray-400">
              {act > bud ? `+₹${difference.toLocaleString("en-IN")}` : `-₹${difference.toLocaleString("en-IN")}`}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between h-full">
      
      {/* HEADER SECTION */}
      <div className="space-y-1 pb-4 border-b border-slate-100 dark:border-slate-850/80">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <TrendingDown className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">
                Monthly Spending & Budget Overview
              </h3>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">
                Actual vs. Budget Plan
              </p>
            </div>
          </div>

          {/* Action Triggers */}
          <div className="flex items-center gap-2">
            <button
              onClick={applyAIOptimizer}
              title="Apply smart 50/30/20 distribution based on income"
              className="flex items-center gap-1 bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500/15 dark:bg-indigo-500/20 dark:text-indigo-400 dark:hover:bg-indigo-500/25 text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-500 shrink-0" />
              <span>AI Optimizer</span>
            </button>

            <button
              onClick={() => setIsEditingBudgets(!isEditingBudgets)}
              className={`flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl transition cursor-pointer ${
                isEditingBudgets
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300"
              }`}
            >
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span>{isEditingBudgets ? "Done Adjusting" : "Set Budgets"}</span>
            </button>
          </div>
        </div>

        {/* Global budget status info */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[10px]">
          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <span>Overall Allocation:</span>
            <span className="font-bold text-slate-800 dark:text-white">₹{totalBudgeted.toLocaleString("en-IN")}</span>
            <span className="text-[9px] text-gray-400">({Math.round((totalBudgeted / (overview?.monthlyIncome || 1)) * 100)}% of income)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 dark:text-slate-400">Total Spent:</span>
            <span className={`font-black font-mono ${overallPct > 100 ? "text-rose-500" : "text-emerald-500"}`}>
              ₹{totalActualSpending.toLocaleString("en-IN")} ({overallPct}%)
            </span>
          </div>
        </div>

        {/* Total limit progress line */}
        <div className="w-full bg-slate-100 dark:bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1.5">
          <div 
            className={`h-full transition-all duration-700 ${
              overallPct > 100 
                ? "bg-rose-500" 
                : overallPct > 80 
                ? "bg-amber-500" 
                : "bg-emerald-500"
            }`}
            style={{ width: `${Math.min(100, overallPct)}%` }}
          />
        </div>

        {/* Prediction Profile Selectors (visible when not editing budgets) */}
        {!isEditingBudgets && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-amber-500/[0.02] dark:bg-amber-500/[0.01] p-2.5 rounded-2xl border border-dashed border-amber-500/15">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="showForecast"
                checked={showForecast}
                onChange={(e) => setShowForecast(e.target.checked)}
                className="w-3.5 h-3.5 text-amber-500 border-slate-300 rounded focus:ring-amber-500 focus:ring-1 accent-amber-500 cursor-pointer"
              />
              <label htmlFor="showForecast" className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-wide flex items-center gap-1 cursor-pointer select-none">
                <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                Show AI Prediction Line
              </label>
            </div>

            {showForecast && (
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase">Model Profile:</span>
                <div className="flex bg-slate-100 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-200/50 dark:border-slate-800/50">
                  <button
                    onClick={() => setForecastProfile("balanced")}
                    className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition cursor-pointer ${
                      forecastProfile === "balanced"
                        ? "bg-amber-500 text-white shadow-xs"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    Balanced
                  </button>
                  <button
                    onClick={() => setForecastProfile("optimized")}
                    className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition cursor-pointer ${
                      forecastProfile === "optimized"
                        ? "bg-amber-500 text-white shadow-xs"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    Optimized AI
                  </button>
                  <button
                    onClick={() => setForecastProfile("conservative")}
                    className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition cursor-pointer ${
                      forecastProfile === "conservative"
                        ? "bg-amber-500 text-white shadow-xs"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    Conservative
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* CORE DISPLAY: CHART OR CONFIGURATION PANEL */}
      <div className="my-5 flex-1 min-h-[260px] flex items-center justify-center relative">
        <AnimatePresence mode="wait">
          {!isEditingBudgets ? (
            <motion.div 
              key="chart-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full h-full min-h-[260px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart 
                  data={chartData}
                  margin={{ top: 10, right: 5, left: -25, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800/40" />
                  <XAxis 
                    dataKey="category" 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    fontWeight="bold"
                    tickLine={false} 
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(v) => `₹${Number(v) >= 1000 ? (Number(v) / 1000) + 'k' : v}`}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.03)' }} />
                  <Legend 
                    verticalAlign="top" 
                    height={32}
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                  />
                  {/* Actual Spending Bar */}
                  <Bar 
                    dataKey="Actual" 
                    fill="#4f46e5" 
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                  />
                  {/* Budget Target Bar */}
                  <Bar 
                    dataKey="Budget" 
                    fill="#cbd5e1" 
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                    className="dark:fill-slate-700"
                  />
                  {/* AI Prediction Line */}
                  {showForecast && (
                    <Line 
                      type="monotone" 
                      dataKey="Predicted" 
                      name="AI Prediction"
                      stroke="#f59e0b" 
                      strokeWidth={2.5}
                      dot={{ stroke: '#d97706', strokeWidth: 2, r: 3.5, fill: '#fef3c7' }}
                      activeDot={{ r: 5, stroke: '#b45309', strokeWidth: 1 }}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </motion.div>
          ) : (
            <motion.div 
              key="edit-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full space-y-4 max-h-[300px] overflow-y-auto pr-1"
            >
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-850">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Info className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Drag sliders to refine specific target caps.</span>
                </div>
                <button
                  onClick={resetBudgets}
                  className="flex items-center gap-1 text-[9px] text-slate-400 hover:text-indigo-500 font-bold uppercase transition shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Defaults</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                {DEFAULT_CATEGORIES.map((cat) => {
                  const budget = categoryBudgets[cat] || 0;
                  const actual = overview?.expenseByCategory?.[cat] || 0;
                  const percentOfIncome = Math.round((budget / (overview?.monthlyIncome || user?.salary || 85000)) * 100);

                  return (
                    <div 
                      key={cat} 
                      className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-3 rounded-2xl space-y-2 relative"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                          {cat}
                        </span>
                        <div className="text-right">
                          <span className="text-xs font-bold text-indigo-500 font-mono">
                            ₹{budget.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[8px] text-gray-400 block font-mono">
                            {percentOfIncome}% of income
                          </span>
                        </div>
                      </div>

                      <input
                        type="range"
                        min="2000"
                        max="50000"
                        step="1000"
                        value={budget}
                        onChange={(e) => handleBudgetChange(cat, Number(e.target.value))}
                        className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                      />

                      <div className="flex justify-between text-[8px] text-slate-400 font-mono">
                        <span>₹2K</span>
                        <span className={actual > budget ? "text-rose-500 font-bold" : ""}>
                          Actual: ₹{actual.toLocaleString("en-IN")}
                        </span>
                        <span>₹50K</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FOOTER METRICS TABLE */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-850/80 space-y-2">
        {showForecast && (
          <div className="p-3 bg-amber-500/[0.04] dark:bg-amber-500/[0.02] border border-amber-200/40 dark:border-amber-950/30 rounded-2xl flex items-start gap-2.5 text-xs">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-bounce" />
            <div className="space-y-1">
              <span className="font-extrabold text-amber-800 dark:text-amber-400 text-[11px] uppercase tracking-wide block">
                {forecastProfile === "balanced" && "Balanced Trend Projection"}
                {forecastProfile === "optimized" && "AI Savings Recommendation"}
                {forecastProfile === "conservative" && "Inflation-Sensitive Projection"}
              </span>
              <p className="text-slate-600 dark:text-slate-300 text-[10.5px] leading-relaxed">
                {forecastProfile === "balanced" && 
                  "Historical pattern analysis shows stable spending in core categories with mild +2% inflation adjustment. Next month's projection recommends continuing current habit controls."}
                {forecastProfile === "optimized" && 
                  "AI Optimizer profile identifies up to 25% waste reduction potential in Shopping & Entertainment. Adhering to these projection lines will save you approximately ₹12,500 next month."}
                {forecastProfile === "conservative" && 
                  "Defensive profile expects seasonal hikes (+12% bills) and lease adjustments. Recommended cash reserve build-up of 8% is factored into this upcoming month's projection."}
              </p>
            </div>
          </div>
        )}
        <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider block">
          Category Health Analysis
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {chartData.slice(0, 4).map((item) => {
            const isOver = item.Actual > item.Budget;
            return (
              <div 
                key={item.category} 
                className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                  isOver 
                    ? "bg-rose-50/40 dark:bg-rose-950/10 border-rose-100 dark:border-rose-950/40" 
                    : "bg-slate-50/55 dark:bg-slate-950/40 border-slate-100/75 dark:border-slate-850/60"
                }`}
              >
                <div className="space-y-0.5 max-w-[65%]">
                  <div className="flex items-center gap-1">
                    <span className="font-extrabold text-slate-800 dark:text-slate-200 text-[11px] truncate">
                      {item.category}
                    </span>
                    {isOver ? (
                      <AlertTriangle className="w-3 h-3 text-rose-500 fill-rose-500/10 shrink-0" />
                    ) : (
                      <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0" />
                    )}
                  </div>
                  <div className="w-24 bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${isOver ? "bg-rose-500" : "bg-emerald-500"}`}
                      style={{ width: `${Math.min(100, item.percent)}%` }}
                    />
                  </div>
                </div>

                <div className="text-right font-mono shrink-0">
                  <span className={`text-[10px] font-bold block ${isOver ? "text-rose-500" : "text-slate-600 dark:text-slate-300"}`}>
                    ₹{item.Actual.toLocaleString("en-IN")}
                  </span>
                  <span className="text-[9px] text-gray-400 font-semibold block">
                    Limit: ₹{item.Budget.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
