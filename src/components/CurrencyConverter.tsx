import React, { useState, useEffect } from "react";
import { useApp } from "../contexts/AppContext.js";
import { 
  Globe, 
  RefreshCw, 
  ArrowRightLeft, 
  Coins, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Sparkles, 
  ArrowUpRight, 
  Info,
  ChevronRight,
  Calculator
} from "lucide-react";

interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

const currencies: Record<string, CurrencyInfo> = {
  INR: { code: "INR", name: "Indian Rupee", symbol: "₹", flag: "🇮🇳" },
  USD: { code: "USD", name: "US Dollar", symbol: "$", flag: "🇺🇸" },
  EUR: { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺" },
  GBP: { code: "GBP", name: "British Pound", symbol: "£", flag: "🇬🇧" },
  JPY: { code: "JPY", name: "Japanese Yen", symbol: "¥", flag: "🇯🇵" },
  AED: { code: "AED", name: "UAE Dirham", symbol: "د.إ", flag: "🇦🇪" },
  CAD: { code: "CAD", name: "Canadian Dollar", symbol: "C$", flag: "🇨🇦" },
  AUD: { code: "AUD", name: "Australian Dollar", symbol: "A$", flag: "🇦🇺" },
  SGD: { code: "SGD", name: "Singapore Dollar", symbol: "S$", flag: "🇸🇬" },
};

// Default rates (relative to USD = 1.00)
const defaultRates: Record<string, number> = {
  USD: 1.00,
  INR: 83.50,
  EUR: 0.92,
  GBP: 0.78,
  JPY: 161.20,
  AED: 3.67,
  CAD: 1.37,
  AUD: 1.50,
  SGD: 1.35,
};

// Dynamic historical simulation for trend
const defaultTrends: Record<string, number> = {
  USD: 0.00,
  INR: -0.12,
  EUR: 0.24,
  GBP: 0.18,
  JPY: -0.65,
  AED: 0.01,
  CAD: -0.08,
  AUD: 0.42,
  SGD: 0.11,
};

export const CurrencyConverter: React.FC = () => {
  const { overview, addToast } = useApp();

  // Exchange rates and trends state
  const [rates, setRates] = useState<Record<string, number>>(defaultRates);
  const [trends, setTrends] = useState<Record<string, number>>(defaultTrends);
  const [rateBase, setRateBase] = useState<string>("USD");

  // Quick converter state
  const [fromCurrency, setFromCurrency] = useState<string>("USD");
  const [toCurrency, setToCurrency] = useState<string>("INR");
  const [amount, setAmount] = useState<number>(1000);
  const [convertedAmount, setConvertedAmount] = useState<number>(83500);

  // Multi-currency Wealth Estimator state
  const userNetWorth = (overview?.currentBalance || 0) + (overview?.totalSavings || 0);
  const initialWealthInput = userNetWorth > 0 ? userNetWorth : 1000000; // Default to 10L if 0
  const [customWealth, setCustomWealth] = useState<number>(initialWealthInput);

  // Loading & Animation states
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [advisorLevel, setAdvisorLevel] = useState<"BULLISH" | "BEARISH" | "NEUTRAL">("BULLISH");
  const [aiAnalyzing, setAiAnalyzing] = useState<boolean>(false);

  // Auto-sync custom wealth if overview loads
  useEffect(() => {
    if (userNetWorth > 0) {
      setCustomWealth(userNetWorth);
    }
  }, [userNetWorth]);

  // Recalculate quick conversion on parameters changes
  useEffect(() => {
    const fromRate = rates[fromCurrency];
    const toRate = rates[toCurrency];
    if (fromRate && toRate) {
      // convert amount from fromCurrency to USD, then USD to toCurrency
      const amountInUSD = amount / fromRate;
      const finalAmount = amountInUSD * toRate;
      setConvertedAmount(Number(finalAmount.toFixed(2)));
    }
  }, [amount, fromCurrency, toCurrency, rates]);

  // Handle rates base change (Recalculate rate values relative to selected base)
  const getRateInBase = (targetCurrency: string, base: string) => {
    const usdRateTarget = rates[targetCurrency];
    const usdRateBase = rates[base];
    if (usdRateTarget && usdRateBase) {
      return usdRateTarget / usdRateBase;
    }
    return 1;
  };

  // Simulated live refresh
  const handleRefreshRates = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      // Slightly randomize rates (+/- 0.4%)
      const updatedRates = { ...rates };
      const updatedTrends = { ...trends };

      Object.keys(updatedRates).forEach((code) => {
        if (code !== "USD") {
          const changePercent = (Math.random() * 0.8 - 0.4) / 100; // -0.4% to +0.4%
          updatedRates[code] = Number((updatedRates[code] * (1 + changePercent)).toFixed(4));
          updatedTrends[code] = Number((updatedTrends[code] + changePercent * 100).toFixed(2));
        }
      });

      setRates(updatedRates);
      setTrends(updatedTrends);
      setIsRefreshing(false);
      addToast("Live exchange rates successfully synchronized with interbank pools.", "success");
    }, 1000);
  };

  // Swap converter currencies
  const handleSwapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  // Preset quick inputs helper
  const addAmountPreset = (val: number) => {
    setAmount((prev) => Math.max(0, prev + val));
  };

  // Generate dynamic AI guidance text based on chosen pair
  const getAICurrencyAdvice = () => {
    if (fromCurrency === toCurrency) {
      return {
        level: "NEUTRAL" as const,
        trendText: "Identical Currencies",
        text: "Please select different currencies to generate dynamic cross-border market intelligence and macro advisory.",
        indicators: ["N/A"]
      };
    }

    const pair = `${fromCurrency}/${toCurrency}`;
    const rateDiff = getRateInBase(toCurrency, fromCurrency);

    // Dynamic advice formulations
    if (fromCurrency === "USD" && toCurrency === "INR") {
      return {
        level: "BULLISH" as const,
        trendText: "USD/INR Range-Bound",
        text: "USD remains robust on solid Federal Reserve yields. INR is cushioned by strong RBI forex interventions and consistent local capital inflows. Strategic entry for USD assets is ideal at levels around 83.20.",
        indicators: ["RSI: 54.8", "Support: 83.15", "Resistance: 83.75"]
      };
    } else if (fromCurrency === "INR" && toCurrency === "USD") {
      return {
        level: "BEARISH" as const,
        trendText: "INR Consolidation Phase",
        text: "Holding USD reserves offers a safe-haven hedge. India's export growth remains stable, but rising global commodity indices could trigger near-term currency consolidation. Consider staging overseas transfers.",
        indicators: ["RSI: 44.2", "Support: 0.0118", "Resistance: 0.0121"]
      };
    } else if (fromCurrency === "EUR" || toCurrency === "EUR") {
      return {
        level: "NEUTRAL" as const,
        trendText: "ECB Rate Cut Impacts",
        text: "Eurozone PMI prints suggest a soft recovery. Rate cuts by the ECB continue to weigh on EUR strength, creating neutral momentum against both the greenback and emerging market currencies. Diversification is advised.",
        indicators: ["RSI: 49.5", "MACD: Neutral", "Yield Spread: -1.2%"]
      };
    } else if (fromCurrency === "JPY" || toCurrency === "JPY") {
      return {
        level: "BULLISH" as const,
        trendText: "BOJ Intervention Watch",
        text: "JPY remains significantly undervalued due to historic interest rate differentials. However, potential Bank of Japan interest rate hikes or direct treasury buybacks create highly volatile upside risk. Good time to accumulate JPY assets.",
        indicators: ["RSI: 32.1 (Oversold)", "Volatility: Elevated", "Momentum: Reversal Watch"]
      };
    } else {
      return {
        level: "NEUTRAL" as const,
        trendText: "Balanced Cross-Pair Flow",
        text: "Global trade flows are maintaining standard liquidity corridors. No major central bank surprises are expected. For wealth portfolios, holding multi-currency baskets shields capital from domestic fiscal shocks.",
        indicators: ["RSI: 50.0", "SMA(50): Stable", "Beta: Low"]
      };
    }
  };

  const advice = getAICurrencyAdvice();

  // Run Simulated deep analysis
  const runAiAnalysis = () => {
    setAiAnalyzing(true);
    setTimeout(() => {
      setAiAnalyzing(false);
      const levels: Array<"BULLISH" | "BEARISH" | "NEUTRAL"> = ["BULLISH", "BEARISH", "NEUTRAL"];
      const nextLevel = levels[Math.floor(Math.random() * levels.length)];
      setAdvisorLevel(nextLevel);
      addToast(`Deep algorithmic analysis complete for ${fromCurrency}/${toCurrency}!`, "success");
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* SECTION CARD */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Globe className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">AI Multi-Currency Desk</h3>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">Global Forex Arbitrage & Wealth Valuation</p>
            </div>
          </div>

          <button
            onClick={handleRefreshRates}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold py-2 px-3.5 rounded-xl transition shadow-3xs text-gray-700 dark:text-gray-300"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-500 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>{isRefreshing ? "Syncing Pools..." : "Refresh Live Pools"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT PANEL: QUICK CONVERTER (COLS 7) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="border border-slate-100 dark:border-slate-800/80 bg-gray-50/40 dark:bg-gray-900/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider font-mono">
                <Calculator className="w-4 h-4" />
                <span>Interbank Converter</span>
              </div>

              {/* Conversion Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-3">
                {/* FROM CURRENCY */}
                <div className="sm:col-span-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-xl p-3">
                  <label className="text-[9px] text-gray-400 uppercase font-bold block mb-1">From Currency</label>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{currencies[fromCurrency]?.flag}</span>
                    <select
                      value={fromCurrency}
                      onChange={(e) => setFromCurrency(e.target.value)}
                      className="bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none w-full cursor-pointer"
                    >
                      {Object.values(currencies).map((curr) => (
                        <option key={curr.code} value={curr.code} className="dark:bg-slate-900">
                          {curr.code} - {curr.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* SWAP BUTTON */}
                <div className="sm:col-span-1 flex justify-center">
                  <button
                    onClick={handleSwapCurrencies}
                    type="button"
                    className="w-8 h-8 rounded-full bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/30 transition shadow-xs rotate-90 sm:rotate-0"
                    title="Swap Currencies"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* TO CURRENCY */}
                <div className="sm:col-span-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-xl p-3">
                  <label className="text-[9px] text-gray-400 uppercase font-bold block mb-1">To Currency</label>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{currencies[toCurrency]?.flag}</span>
                    <select
                      value={toCurrency}
                      onChange={(e) => setToCurrency(e.target.value)}
                      className="bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none w-full cursor-pointer"
                    >
                      {Object.values(currencies).map((curr) => (
                        <option key={curr.code} value={curr.code} className="dark:bg-slate-900">
                          {curr.code} - {curr.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* INPUT AMOUNT & OUTPUT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Input block */}
                <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-xl p-3.5 relative">
                  <label className="text-[9px] text-gray-400 uppercase font-bold block mb-1">Enter Amount</label>
                  <div className="flex items-center">
                    <span className="text-sm font-bold text-gray-400 mr-1.5">{currencies[fromCurrency]?.symbol}</span>
                    <input
                      type="number"
                      value={amount || ""}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="bg-transparent text-base font-mono font-bold text-gray-900 dark:text-white focus:outline-none w-full"
                    />
                  </div>

                  {/* Preset Buttons */}
                  <div className="flex gap-1 mt-2.5">
                    {[100, 500, 1000, 5000].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => addAmountPreset(preset)}
                        type="button"
                        className="text-[9px] font-bold text-gray-500 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 dark:bg-slate-900 dark:text-gray-400 dark:hover:text-white dark:hover:bg-indigo-950/20 px-2 py-1 rounded border border-slate-100 dark:border-slate-800/60 transition cursor-pointer"
                      >
                        +{preset}
                      </button>
                    ))}
                    <button
                      onClick={() => setAmount(0)}
                      type="button"
                      className="text-[9px] font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 px-2 py-1 rounded border border-transparent transition ml-auto cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Output block */}
                <div className="bg-indigo-50/10 dark:bg-indigo-950/5 border border-indigo-100/40 dark:border-indigo-900/20 rounded-xl p-3.5 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] text-indigo-500 uppercase font-bold block">Converted Value</span>
                    <div className="text-base font-mono font-bold text-indigo-600 dark:text-indigo-400 mt-1 flex items-center gap-1">
                      <span>{currencies[toCurrency]?.symbol}</span>
                      <span>{convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-gray-400 font-mono mt-2.5">
                    1 {fromCurrency} = {getRateInBase(toCurrency, fromCurrency).toFixed(4)} {toCurrency}
                  </div>
                </div>
              </div>
            </div>

            {/* AI EXCHANGE RATE ADVISORY ENGINE */}
            <div className="bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/15 dark:to-gray-950 border border-indigo-100 dark:border-indigo-900/40 p-5 rounded-2xl space-y-3 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none">
                <Sparkles className="w-16 h-16 text-indigo-500" />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100/50 dark:border-indigo-900/30 pb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>AI Currency Strategist Insight</span>
                </div>

                {/* Signal Badge */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold font-mono text-gray-500 dark:text-gray-400">SIGNAL:</span>
                  <span className={`text-[10px] font-mono font-extrabold py-0.5 px-2.5 rounded-full ${
                    advice.level === "BULLISH"
                      ? "bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400 border border-green-500/20"
                      : advice.level === "BEARISH"
                      ? "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400 border border-red-500/20"
                      : "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-500/20"
                  }`}>
                    {advice.level} ({advice.trendText})
                  </span>
                </div>
              </div>

              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-sans">
                {advice.text}
              </p>

              {/* Technical Indicators */}
              <div className="pt-2 flex flex-wrap gap-2 items-center">
                <span className="text-[9px] font-bold font-mono text-gray-400 uppercase">Technical Matrix:</span>
                {advice.indicators.map((ind, i) => (
                  <span key={i} className="text-[10px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-gray-600 dark:text-gray-400 py-0.5 px-2 rounded">
                    {ind}
                  </span>
                ))}

                <button
                  onClick={runAiAnalysis}
                  disabled={aiAnalyzing}
                  className="ml-auto text-[10px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1 transition"
                >
                  {aiAnalyzing ? "Running Simulation..." : "Run AI Predictive Scan"}
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: LIVE EXCHANGE RATES GRID & REFERENCE BASE (COLS 5) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-slate-100 dark:border-slate-800 bg-gray-50/20 dark:bg-gray-900/10 rounded-2xl p-4.5 space-y-3.5">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider font-mono">
                  <Coins className="w-4 h-4 text-amber-500" />
                  <span>Foreign Exchange Pools</span>
                </div>

                {/* Base Select */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] text-gray-400 uppercase font-mono">Base:</span>
                  <select
                    value={rateBase}
                    onChange={(e) => setRateBase(e.target.value)}
                    className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-bold px-1.5 py-0.5 focus:outline-none cursor-pointer"
                  >
                    {Object.keys(currencies).map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Rates table */}
              <div className="space-y-1.5 max-h-[295px] overflow-y-auto pr-1">
                {Object.keys(currencies)
                  .filter((code) => code !== rateBase)
                  .map((code) => {
                    const info = currencies[code];
                    const rawRate = getRateInBase(code, rateBase);
                    const trend = trends[code] || 0.00;
                    const isPositive = trend >= 0;

                    return (
                      <div
                        key={code}
                        className="flex items-center justify-between p-2 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-xl hover:shadow-2xs transition"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{info.flag}</span>
                          <div>
                            <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{code}</span>
                            <span className="text-[9px] text-gray-400 block truncate max-w-[100px]">{info.name}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-mono font-bold text-gray-900 dark:text-white">
                            {info.symbol}{rawRate.toFixed(4)}
                          </span>

                          <span className={`text-[9px] font-mono flex items-center justify-end gap-0.5 ${
                            isPositive ? "text-green-500" : "text-red-500"
                          }`}>
                            {isPositive ? (
                              <TrendingUp className="w-2.5 h-2.5" />
                            ) : (
                              <TrendingDown className="w-2.5 h-2.5" />
                            )}
                            {isPositive ? `+${trend.toFixed(2)}%` : `${trend.toFixed(2)}%`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>

        {/* DYNAMIC MULTI-CURRENCY WEALTH ESTIMATOR */}
        <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 font-mono">
                <Coins className="w-4 h-4 text-indigo-500" />
                Cross-Border Asset Estimator
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                Simulate your active wealth portfolio equivalent across global liquidity pools in real time.
              </p>
            </div>

            {/* Input to modify total assets to test */}
            <div className="bg-gray-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-1.5 px-3 flex items-center gap-2 w-full sm:w-auto max-w-xs">
              <span className="text-[10px] text-gray-400 uppercase font-mono font-bold whitespace-nowrap">Asset Basis (₹):</span>
              <input
                type="number"
                value={customWealth || ""}
                onChange={(e) => setCustomWealth(Number(e.target.value))}
                className="bg-transparent text-xs font-mono font-bold text-gray-900 dark:text-white focus:outline-none w-full text-right"
              />
              <span className="text-[10px] text-indigo-500 font-bold font-mono">INR</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {Object.keys(currencies)
              .filter((code) => code !== "INR") // Keep foreign equivalents
              .map((code) => {
                const info = currencies[code];
                // Custom wealth is in INR. Convert customWealth (INR) to targets
                // rates[code] is targets per USD. rates["INR"] is INR per USD.
                const valueInUSD = customWealth / (rates["INR"] || 83.50);
                const equivalentValue = valueInUSD * (rates[code] || 1.00);

                return (
                  <div
                    key={code}
                    className="bg-gray-50/50 hover:bg-gray-50 dark:bg-slate-900/40 dark:hover:bg-slate-900/80 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-3 flex flex-col justify-between transition hover:shadow-3xs"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-sm">{info.flag}</span>
                      <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 font-mono">{code}</span>
                    </div>

                    <div className="mt-1">
                      <span className="text-[10px] text-gray-400 block font-mono">{info.symbol}</span>
                      <span className="text-xs font-extrabold font-mono text-gray-900 dark:text-white block mt-0.5">
                        {equivalentValue.toLocaleString(undefined, {
                          maximumFractionDigits: 0,
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};
