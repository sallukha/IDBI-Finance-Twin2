import React, { useState, useEffect } from "react";
import { useApp } from "../contexts/AppContext.js";
import { 
  Sparkles, 
  X, 
  ChevronRight, 
  ChevronLeft, 
  ShieldCheck, 
  TrendingUp, 
  Coins, 
  Target, 
  Fingerprint, 
  MessageSquare,
  Check,
  CheckCircle,
  HelpCircle,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const { user, biometricSupported, biometricEnabled, setBiometricEnabledState, addToast } = useApp();
  const [currentStep, setCurrentStep] = useState(0);

  // Interactive step states
  const [selectedMockGoal, setSelectedMockGoal] = useState<string>("Emergency Fund");
  const [goalAmount, setGoalAmount] = useState<number>(500000);
  const [hasInteractedWithBiometrics, setHasInteractedWithBiometrics] = useState(false);

  // If the user name is available, customize greetings
  const firstName = user?.fullName ? user.fullName.split(" ")[0] : "Buddy";
  const userRisk = user?.riskLevel || "Medium";

  // Reset steps on open
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Features data
  const steps = [
    {
      title: `Welcome to FinBuddy, ${firstName}!`,
      subtitle: "Your Intelligent Digital Wealth Partner",
      icon: <Sparkles className="w-12 h-12 text-indigo-500 animate-pulse" />,
      content: (
        <div className="space-y-4 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
            We are thrilled to help you navigate your journey toward secure, cross-border financial independence. Your account has been personalized based on your details:
          </p>
          
          <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto pt-2">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl p-3 text-center">
              <span className="text-[10px] text-gray-400 font-bold uppercase font-mono block">Age</span>
              <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-0.5 block">{user?.age || 26} yrs</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl p-3 text-center">
              <span className="text-[10px] text-gray-400 font-bold uppercase font-mono block">Salary</span>
              <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-0.5 block">₹{(user?.salary || 85000).toLocaleString()}</span>
            </div>
            <div className="bg-indigo-50/55 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl p-3 text-center">
              <span className="text-[10px] text-indigo-500 font-bold uppercase font-mono block">Risk Profile</span>
              <span className={`text-xs font-extrabold mt-0.5 block ${
                userRisk === "High" ? "text-rose-500" : userRisk === "Low" ? "text-emerald-500" : "text-amber-500"
              }`}>{userRisk}</span>
            </div>
          </div>

          <div className="bg-indigo-500/5 dark:bg-indigo-500/10 rounded-2xl p-4.5 border border-indigo-500/10 text-left max-w-md mx-auto mt-4">
            <h5 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 font-mono mb-1">
              <Award className="w-4 h-4" />
              ALGORITHMIC ROADMAP ACTIVE
            </h5>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              We've enabled tailored investment projections matching your <span className="font-semibold">{userRisk}</span> risk tolerance. Enjoy intelligent savings milestones and low-exposure diversification.
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Goal-Oriented Wealth",
      subtitle: "Visual Milestones & Dynamic Progress Tracking",
      icon: <Target className="w-12 h-12 text-emerald-500" />,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-300 text-center max-w-sm mx-auto leading-relaxed">
            Create visual milestones, set auto-saving budgets, and track progress beautifully. Try interacting with our mock planner below:
          </p>

          <div className="border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 rounded-2xl p-4 max-w-md mx-auto space-y-3.5">
            <span className="text-[9px] text-gray-400 uppercase font-bold font-mono block text-center">Interactive Milestone Simulator</span>
            
            {/* Mock Category Selector */}
            <div className="grid grid-cols-3 gap-2">
              {["Emergency Fund", "Buy Home", "Retirement Pot"].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedMockGoal(type)}
                  className={`py-1.5 px-2.5 rounded-xl text-[10px] font-bold border transition cursor-pointer ${
                    selectedMockGoal === type
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/25 dark:text-emerald-300"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Simulated Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                <span>Target Balance</span>
                <span className="font-bold text-slate-800 dark:text-white">₹{goalAmount.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="100000"
                max="5000000"
                step="50000"
                value={goalAmount}
                onChange={(e) => setGoalAmount(Number(e.target.value))}
                className="w-full accent-emerald-500 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-lg cursor-pointer focus:outline-none"
              />
            </div>

            {/* Simulated Progress view */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl p-3 flex items-center justify-between">
              <div>
                <span className="text-[9px] text-gray-400 font-mono">ESTIMATED REACH TIME</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block font-mono">
                  {Math.round(goalAmount / ((user?.salary || 85000) * 0.25))} Months
                </span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-gray-400 font-mono">SAVINGS RATE (25%)</span>
                <span className="text-xs font-bold text-slate-800 dark:text-white block font-mono">
                  ₹{Math.round((user?.salary || 85000) * 0.25).toLocaleString()}/mo
                </span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "AI Co-Pilot & Global Currency",
      subtitle: "AI Advisory Desk & Interbank Foreign Pools",
      icon: <Coins className="w-12 h-12 text-indigo-500" />,
      content: (
        <div className="space-y-4 text-center">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm mx-auto">
            Get instant financial optimization, budget checkups, and smart fraud warnings with the AI Finance Desk.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto pt-1">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 text-left shadow-2xs">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2">
                <MessageSquare className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">AI Finance Coach</h5>
              <p className="text-[10px] text-gray-400 dark:text-gray-400 mt-1 leading-normal">
                Speak directly with your voice assistant or chat to analyze portfolio weaknesses, loans, or investments.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 text-left shadow-2xs">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
                <Coins className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">Currency Convertor</h5>
              <p className="text-[10px] text-gray-400 dark:text-gray-400 mt-1 leading-normal">
                Easily simulate your active net wealth across multi-currency interbank corridors like USD, EUR, and GBP.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Biometric Protection Mode",
      subtitle: "Instant 1-Tap Secure Authentication",
      icon: <Fingerprint className="w-12 h-12 text-blue-500 animate-pulse" />,
      content: (
        <div className="space-y-4 text-center">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm mx-auto">
            Secure your wallet with biometric protection. When enabled, enjoy seamless logins via fingerprint scanning or face verification!
          </p>

          {biometricSupported ? (
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 max-w-sm mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">Biometric Login</span>
                  <span className="text-[9px] text-slate-400 block font-mono">SECURE CHIP CREDENTIAL CO-PROCESSOR</span>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    const next = !biometricEnabled;
                    setHasInteractedWithBiometrics(true);
                    await setBiometricEnabledState(next);
                  }}
                  className={`w-12 h-6.5 rounded-full p-1 transition-colors cursor-pointer ${
                    biometricEnabled ? "bg-green-500" : "bg-slate-300 dark:bg-slate-800"
                  }`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform ${
                    biometricEnabled ? "translate-x-5.5" : "translate-x-0"
                  }`} />
                </button>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-2.5 rounded-xl flex items-center gap-2.5 text-left">
                <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
                <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                  Your raw biometrics never leave your device. Access tokens are encrypted within native local keychain sandboxes.
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-2xl p-4.5 text-xs text-left max-w-sm mx-auto">
              <h5 className="font-bold flex items-center gap-1 mb-1 font-mono uppercase text-[10px]">
                <HelpCircle className="w-4 h-4" />
                BIOMETRICS NOT CONFIGURED
              </h5>
              In-browser preview utilizes highly-secured simulations. For live fingerprint integrations, download our native IDBI Android application.
            </div>
          )}
        </div>
      ),
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Completed!
      onClose();
      addToast("Onboarding complete! Welcome to your digital wealth space.", "success");
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative overflow-hidden"
        >
          {/* Subtle background glow effect */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-indigo-500/5 dark:bg-indigo-500/10 blur-3xl pointer-events-none rounded-full" />

          {/* Close button / Skip */}
          <button
            onClick={() => {
              onClose();
              addToast("Tour skipped. You can enable features manually in Dashboard and Profile settings.", "info");
            }}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition p-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-slate-950 cursor-pointer"
            title="Skip Onboarding"
          >
            <X className="w-4.5 h-4.5" />
          </button>

          {/* Content step wrapper */}
          <div className="flex flex-col items-center gap-4 py-3">
            <div className="flex justify-center mb-1">
              {steps[currentStep].icon}
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg md:text-xl font-black text-slate-950 dark:text-white font-display">
                {steps[currentStep].title}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                {steps[currentStep].subtitle}
              </p>
            </div>

            {/* Step Inner View */}
            <div className="w-full min-h-[220px] flex items-center justify-center pt-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="w-full"
                >
                  {steps[currentStep].content}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Stepper Dots & Navigation buttons */}
            <div className="w-full flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
              {/* Back Button */}
              <button
                onClick={handleBack}
                disabled={currentStep === 0}
                className={`flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl transition cursor-pointer ${
                  currentStep === 0
                    ? "text-gray-300 dark:text-gray-700 pointer-events-none"
                    : "text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              {/* Progress Dots */}
              <div className="flex gap-1.5">
                {steps.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentStep(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === currentStep
                        ? "w-5 bg-indigo-500 dark:bg-indigo-400"
                        : "w-1.5 bg-slate-200 dark:bg-slate-800"
                    }`}
                  />
                ))}
              </div>

              {/* Next / Finish Button */}
              <button
                onClick={handleNext}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4.5 rounded-xl transition shadow-md shadow-indigo-500/15 cursor-pointer"
              >
                <span>{currentStep === steps.length - 1 ? "Get Started" : "Next"}</span>
                {currentStep === steps.length - 1 ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
