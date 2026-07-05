import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Notification, DashboardOverview } from "../types.js";
import { motion, AnimatePresence } from "motion/react";

// Multi-language translation database (English & Hindi)
export const translations = {
  en: {
    brand: "FinBuddy AI",
    tagline: "AI-Powered Wealth Advisor",
    dashboard: "Dashboard",
    transactions: "Transactions",
    savingsGoals: "Savings Goals",
    aiTools: "AI Wealth Space",
    adminPanel: "Admin Suite",
    welcome: "Welcome back",
    balance: "Current Balance",
    monthlyIncome: "Monthly Income",
    monthlySpending: "Monthly Spending",
    savings: "Savings Progress",
    investmentValue: "Investment Value",
    healthScore: "Financial Health",
    recentTransactions: "Recent Transactions",
    addExpense: "Add Expense",
    addIncome: "Add Income",
    createGoal: "Create Savings Goal",
    language: "Language",
    theme: "Theme",
    login: "Log In",
    signup: "Sign Up",
    logout: "Log Out",
    profile: "Profile",
    fraudRisk: "AI Fraud Risk",
    allCaughtUp: "All caught up!",
    notifications: "Notifications",
    voiceCoach: "Voice Assistant",
    hindi: "हिन्दी",
    english: "English",
  },
  hi: {
    brand: "फिनबडी AI",
    tagline: "एआई-संचालित वेल्थ एडवाइजर",
    dashboard: "डैशबोर्ड",
    transactions: "लेन-देन",
    savingsGoals: "बचत लक्ष्य",
    aiTools: "एआई वेल्थ स्पेस",
    adminPanel: "एडमिन सूट",
    welcome: "स्वागत है",
    balance: "कुल जमा राशि",
    monthlyIncome: "मासिक आय",
    monthlySpending: "मासिक खर्च",
    savings: "बचत प्रगति",
    investmentValue: "निवेश मूल्य",
    healthScore: "वित्तीय स्वास्थ्य",
    recentTransactions: "हाल के लेन-देन",
    addExpense: "खर्च जोड़ें",
    addIncome: "आय जोड़ें",
    createGoal: "बचत लक्ष्य बनाएं",
    language: "भाषा",
    theme: "थीम",
    login: "लॉग इन करें",
    signup: "साइन अप करें",
    logout: "लॉग आउट",
    profile: "प्रोफ़ाइल",
    fraudRisk: "एआई धोखाधड़ी जोखिम",
    allCaughtUp: "सब ठीक है!",
    notifications: "सूचनाएं",
    voiceCoach: "वॉयस असिस्टेंट",
    hindi: "हिन्दी",
    english: "English",
  },
};

interface AppContextType {
  user: User | null;
  token: string | null;
  language: "en" | "hi";
  theme: "light" | "dark";
  notifications: Notification[];
  unreadCount: number;
  overview: DashboardOverview | null;
  loadingOverview: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setLanguage: (lang: "en" | "hi") => void;
  toggleTheme: () => void;
  t: (key: keyof typeof translations.en) => string;
  refreshOverview: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  markNotificationsRead: () => Promise<void>;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  toasts: Array<{ id: string; message: string; type: "success" | "error" | "info" }>;
  removeToast: (id: string) => void;
  biometricSupported: boolean;
  biometricEnabled: boolean;
  setBiometricEnabledState: (enabled: boolean) => Promise<boolean>;
  biometricLogin: () => Promise<boolean>;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  isLocked: boolean;
  setIsLocked: (locked: boolean) => void;
  autoLockEnabled: boolean;
  setAutoLockEnabled: (enabled: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [language, setLanguageState] = useState<"en" | "hi">("en");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const storedTheme = localStorage.getItem("finbuddy_theme");
    return (storedTheme === "light" || storedTheme === "dark") ? storedTheme : "dark";
  });
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: "success" | "error" | "info" }>>([]);

  // Onboarding State
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  // Auto-lock states
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [autoLockEnabled, setAutoLockEnabledState] = useState<boolean>(() => {
    const stored = localStorage.getItem("finbuddy_autolock_enabled");
    return stored === null ? true : stored === "true";
  });

  const setAutoLockEnabled = (enabled: boolean) => {
    setAutoLockEnabledState(enabled);
    localStorage.setItem("finbuddy_autolock_enabled", String(enabled));
    if (!enabled) {
      setIsLocked(false);
    }
    addToast(enabled ? "Inactivity Auto-Lock Enabled (5m)" : "Inactivity Auto-Lock Disabled", "info");
  };

  const lastActiveRef = React.useRef<number>(Date.now());

  const updateActivity = () => {
    lastActiveRef.current = Date.now();
    localStorage.setItem("finbuddy_last_active", String(Date.now()));
  };

  useEffect(() => {
    if (!user) return;

    updateActivity();

    const handleActivity = () => {
      updateActivity();
    };

    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("keydown", handleActivity);
    window.addEventListener("click", handleActivity);
    window.addEventListener("scroll", handleActivity);
    window.addEventListener("touchstart", handleActivity);

    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("click", handleActivity);
      window.removeEventListener("scroll", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
    };
  }, [user]);

  useEffect(() => {
    if (!user || !autoLockEnabled || isLocked) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - lastActiveRef.current;
      if (elapsed >= 5 * 60 * 1000) { // 5 minutes
        setIsLocked(true);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user, autoLockEnabled, isLocked]);

  useEffect(() => {
    if (user && autoLockEnabled) {
      const lastActive = parseInt(localStorage.getItem("finbuddy_last_active") || "0");
      if (lastActive > 0 && Date.now() - lastActive >= 5 * 60 * 1000) {
        setIsLocked(true);
      }
    }
  }, [user, autoLockEnabled]);

  // Auto-trigger onboarding if new user / not yet onboarded
  useEffect(() => {
    if (user) {
      const onboarded = localStorage.getItem("finbuddy_onboarded_" + user.email);
      if (onboarded !== "true") {
        const timer = setTimeout(() => {
          setIsOnboardingOpen(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    } else {
      setIsOnboardingOpen(false);
    }
  }, [user]);

  // Biometric States
  const [biometricSupported, setBiometricSupported] = useState<boolean>(true);
  const [biometricEnabled, setBiometricEnabled] = useState<boolean>(false);
  const [showScannerModal, setShowScannerModal] = useState<boolean>(false);
  const [scannerStatus, setScannerStatus] = useState<"scanning" | "success" | "error" | null>(null);

  // Detect native fingerprint availability on mount
  useEffect(() => {
    const fp = (window as any).Fingerprint;
    if (fp && fp.isAvailable) {
      fp.isAvailable(
        () => {
          setBiometricSupported(true);
        },
        () => {
          setBiometricSupported(false);
        }
      );
    } else {
      // In web browser preview, we default to true to allow simulation and testing!
      setBiometricSupported(true);
    }

    const storedBiometric = localStorage.getItem("finbuddy_biometric_enabled") === "true";
    setBiometricEnabled(storedBiometric);
  }, []);

  const setBiometricEnabledState = async (enabled: boolean): Promise<boolean> => {
    if (enabled) {
      if (!token || !user) {
        addToast("Please log in first to enable biometrics.", "error");
        return false;
      }
      localStorage.setItem("finbuddy_biometric_token", token);
      localStorage.setItem("finbuddy_biometric_user", JSON.stringify(user));
      localStorage.setItem("finbuddy_biometric_enabled", "true");
      setBiometricEnabled(true);
      addToast("Biometric login enabled successfully!", "success");
      return true;
    } else {
      localStorage.removeItem("finbuddy_biometric_token");
      localStorage.removeItem("finbuddy_biometric_user");
      localStorage.setItem("finbuddy_biometric_enabled", "false");
      setBiometricEnabled(false);
      addToast("Biometric login disabled.", "info");
      return true;
    }
  };

  const biometricLogin = (): Promise<boolean> => {
    return new Promise((resolve) => {
      const enabled = localStorage.getItem("finbuddy_biometric_enabled") === "true";
      const savedToken = localStorage.getItem("finbuddy_biometric_token");
      const savedUserStr = localStorage.getItem("finbuddy_biometric_user");

      if (!enabled || !savedToken || !savedUserStr) {
        addToast("Biometric login is not configured or enabled.", "error");
        resolve(false);
        return;
      }

      const fp = (window as any).Fingerprint;
      if (fp && fp.isAvailable) {
        fp.isAvailable(
          () => {
            fp.show(
              {
                title: "FinBuddy Security Check",
                subtitle: "Authenticate to login",
                description: "Scan your fingerprint or FaceID to verify identity",
                fallbackButtonTitle: "Use Password",
                disableBackup: true,
              },
              () => {
                try {
                  const savedUser = JSON.parse(savedUserStr);
                  login(savedToken, savedUser);
                  addToast("Biometric Authentication Successful!", "success");
                  resolve(true);
                } catch (e) {
                  addToast("Failed to parse saved credentials", "error");
                  resolve(false);
                }
              },
              () => {
                addToast("Biometric login cancelled or failed.", "error");
                resolve(false);
              }
            );
          },
          () => {
            addToast("Biometrics not available on this device.", "error");
            resolve(false);
          }
        );
      } else {
        // Web Simulation Mode
        setShowScannerModal(true);
        setScannerStatus("scanning");

        setTimeout(() => {
          setScannerStatus("success");
          setTimeout(() => {
            try {
              const savedUser = JSON.parse(savedUserStr);
              login(savedToken, savedUser);
              setShowScannerModal(false);
              setScannerStatus(null);
              resolve(true);
            } catch (e) {
              addToast("Failed to parse saved credentials", "error");
              setShowScannerModal(false);
              setScannerStatus(null);
              resolve(false);
            }
          }, 800);
        }, 1800);
      }
    });
  };

  // Toast notifications management
  const addToast = (message: string, type: "success" | "error" | "info") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Initialize from LocalStorage
  useEffect(() => {
    const storedToken = localStorage.getItem("finbuddy_token");
    const storedUser = localStorage.getItem("finbuddy_user");
    const storedLang = localStorage.getItem("finbuddy_lang") as "en" | "hi";

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    if (storedLang) {
      setLanguageState(storedLang);
    }
  }, []);

  // Update HTML theme class when theme changes
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("finbuddy_theme", theme);
  }, [theme]);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    setIsLocked(false);
    localStorage.setItem("finbuddy_token", newToken);
    localStorage.setItem("finbuddy_user", JSON.stringify(newUser));
    updateActivity();
    addToast(`Welcome back, ${newUser.fullName}!`, "success");
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setOverview(null);
    setNotifications([]);
    localStorage.removeItem("finbuddy_token");
    localStorage.removeItem("finbuddy_user");
    addToast("Logged out successfully.", "info");
  };

  const setLanguage = (lang: "en" | "hi") => {
    setLanguageState(lang);
    localStorage.setItem("finbuddy_lang", lang);
    addToast(lang === "en" ? "Language changed to English" : "भाषा बदलकर हिन्दी कर दी गई है।", "info");
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const t = (key: keyof typeof translations.en): string => {
    return translations[language][key] || translations["en"][key] || String(key);
  };

  // Fetch Dashboard Analytics
  const refreshOverview = async () => {
    if (!token) return;
    setLoadingOverview(true);
    try {
      const res = await fetch("/api/finance/overview", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setOverview(data);
      }
    } catch (e) {
      console.error("Failed to load overview analytics", e);
    } finally {
      setLoadingOverview(false);
    }
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/finance/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e);
    }
  };

  // Mark all notifications read
  const markNotificationsRead = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/finance/notifications/read-all", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch fresh data when user logs in
  useEffect(() => {
    if (token) {
      refreshOverview();
      fetchNotifications();

      // Setup polling for dynamic notifications
      const interval = setInterval(() => {
        fetchNotifications();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [token]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        language,
        theme,
        notifications,
        unreadCount,
        overview,
        loadingOverview,
        login,
        logout,
        setLanguage,
        toggleTheme,
        t,
        refreshOverview,
        fetchNotifications,
        markNotificationsRead,
        addToast,
        toasts,
        removeToast,
        biometricSupported,
        biometricEnabled,
        setBiometricEnabledState,
        biometricLogin,
        isOnboardingOpen,
        setIsOnboardingOpen,
        isLocked,
        setIsLocked,
        autoLockEnabled,
        setAutoLockEnabled,
      }}
    >
      {children}

      {/* GLOBAL BIOMETRIC SCANNING OVERLAY (FOR BROWSER SIMULATION) */}
      <AnimatePresence>
        {showScannerModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center relative overflow-hidden"
            >
              {/* Laser Scanner effect */}
              {scannerStatus === "scanning" && (
                <div className="absolute inset-x-0 top-1/4 h-1 bg-blue-500 shadow-[0_0_15px_#3b82f6] animate-bounce" />
              )}
              
              <div className="flex flex-col items-center gap-6">
                <div className="relative">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 ${
                    scannerStatus === "success" 
                      ? "bg-emerald-500/20 text-emerald-500" 
                      : "bg-blue-500/10 text-blue-500 animate-pulse"
                  }`}>
                    {scannerStatus === "success" ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-12 h-12 transition-transform duration-500 scale-110"
                      >
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-12 h-12"
                      >
                        <path d="M12 2a10 10 0 0 1 10 10" />
                        <path d="M12 22a10 10 0 0 1-10-10" />
                        <path d="M12 8a4 4 0 0 1 4 4" />
                        <path d="M12 16a4 4 0 0 1-4-4" />
                        <path d="M12 12h.01" />
                        <path d="M12 5a7 7 0 0 1 7 7" />
                        <path d="M12 19a7 7 0 0 1-7-7" />
                      </svg>
                    )}
                  </div>
                  {scannerStatus === "success" && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center text-emerald-500"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-10 h-10 bg-slate-900/40 rounded-full p-1"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </motion.div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white font-display">
                    {scannerStatus === "success" ? "Verification Successful" : "Security Verification"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[240px] leading-relaxed mx-auto">
                    {scannerStatus === "success" 
                      ? "Welcome back to your secure wealth space." 
                      : "Scan your fingerprint or face to authenticate securely."}
                  </p>
                </div>

                {scannerStatus === "scanning" && (
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-blue-500 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
                    SIMULATING SECURE CHIP READ
                  </div>
                )}

                <button
                  onClick={() => {
                    setShowScannerModal(false);
                    setScannerStatus(null);
                  }}
                  className="mt-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 transition"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
};
