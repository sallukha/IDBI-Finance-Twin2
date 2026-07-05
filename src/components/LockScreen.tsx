import React, { useState } from "react";
import { useApp } from "../contexts/AppContext.js";
import { motion } from "motion/react";
import { Lock, Unlock, Fingerprint, Eye, EyeOff, ShieldAlert, Sparkles, Loader2 } from "lucide-react";

export const LockScreen: React.FC = () => {
  const { user, biometricEnabled, biometricLogin, setIsLocked, addToast } = useApp();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePasswordUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user?.email, password }),
      });

      const data = await res.json();
      if (res.status === 200) {
        setIsLocked(false);
        addToast("Application unlocked successfully!", "success");
      } else {
        setError(data.error || "Incorrect password. Please try again.");
        addToast("Authentication failed", "error");
      }
    } catch (err) {
      setError("Network or connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricUnlock = async () => {
    setError(null);
    try {
      const success = await biometricLogin();
      if (success) {
        setIsLocked(false);
      }
    } catch (err) {
      setError("Biometric authentication failed");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[9999] bg-slate-900/90 dark:bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 overflow-hidden"
    >
      {/* Decorative gradient glowing spheres */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />

      <motion.div
        initial={{ scale: 0.9, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 180 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-8 shadow-2xl relative"
      >
        <div className="flex flex-col items-center text-center">
          {/* Lock Icon Emblem */}
          <div className="relative mb-6">
            <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
              <Lock className="w-8 h-8 animate-pulse" />
            </div>
            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </span>
          </div>

          <div className="space-y-1 mb-8">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              FinBuddy App Locked
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
              For your financial security, please authenticate to unlock your personalized wealth advisor.
            </p>
          </div>

          {/* User Profile Info Card */}
          {user && (
            <div className="w-full flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800/60 rounded-2xl mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                {user.fullName.charAt(0)}
              </div>
              <div className="text-left flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                  {user.fullName}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {user.email}
                </p>
              </div>
              <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/[0.05] border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Active Session
              </span>
            </div>
          )}

          {/* Error Message Box */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex items-start gap-2.5 p-3.5 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-left text-xs text-rose-700 dark:text-rose-300 mb-5"
            >
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <p className="font-semibold leading-relaxed">{error}</p>
            </motion.div>
          )}

          {/* Password Authentication Form */}
          <form onSubmit={handlePasswordUnlock} className="w-full space-y-4">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter account password"
                className="w-full py-3 px-4 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition duration-150"
                required
                disabled={loading}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-300 disabled:to-slate-300 dark:disabled:from-slate-800 dark:disabled:to-slate-800 text-white font-bold text-xs rounded-2xl shadow-lg shadow-blue-500/10 cursor-pointer disabled:cursor-not-allowed transition duration-150 transform hover:scale-[1.01]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Authenticate Securely</span>
                </>
              )}
            </button>
          </form>

          {/* Secondary Option: Biometrics */}
          {biometricEnabled && (
            <div className="w-full mt-4">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
                <span className="flex-shrink mx-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Or use Biometrics
                </span>
                <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
              </div>

              <button
                type="button"
                onClick={handleBiometricUnlock}
                className="w-full flex items-center justify-center gap-2.5 py-3 px-4 bg-emerald-500/10 dark:bg-emerald-500/[0.04] border border-emerald-500/20 dark:border-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold text-xs rounded-2xl cursor-pointer transition duration-150"
              >
                <Fingerprint className="w-4 h-4 text-emerald-500" />
                <span>Verify Fingerprint / FaceID</span>
              </button>
            </div>
          )}

          <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800/60 w-full flex items-center justify-center gap-1.5 text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
            <span>Secure Sandbox Vault</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
