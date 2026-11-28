import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { flushSync } from "react-dom";

export type ThemeMode = "dark" | "light";
export type SheetMode = "expense" | "income";

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: (e: React.MouseEvent<HTMLButtonElement>) => void;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  addSheetMode: SheetMode | null;
  openAddSheet: (mode: SheetMode) => void;
  closeAddSheet: () => void;
  isPeriodSheetOpen: boolean;
  openPeriodSheet: () => void;
  closePeriodSheet: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  if (
    typeof document !== "undefined" &&
    document.documentElement.dataset.theme
  ) {
    return document.documentElement.dataset.theme === "light"
      ? "light"
      : "dark";
  }
  try {
    const saved =
      localStorage.getItem("pennywise-theme") || localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  } catch {
    return "dark";
  }
}

function applyThemeToDocument(nextTheme: ThemeMode) {
  document.documentElement.dataset.theme = nextTheme;
  document.documentElement.style.colorScheme = nextTheme;
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute(
      "content",
      nextTheme === "light" ? "#f4f4f6" : "#000000"
    );
  }
  try {
    localStorage.setItem("pennywise-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [selectedMonth, setSelectedMonth] = useState<string>("current");
  const [addSheetMode, setAddSheetMode] = useState<SheetMode | null>(null);
  const [isPeriodSheetOpen, setIsPeriodSheetOpen] = useState(false);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const toggleTheme = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      if (!docWithTransition.startViewTransition || prefersReducedMotion) {
        setTheme(nextTheme);
        return;
      }

      const rect = e.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      document.documentElement.classList.add("vt-switching");
      const transition = docWithTransition.startViewTransition(() => {
        applyThemeToDocument(nextTheme);
        flushSync(() => {
          setTheme(nextTheme);
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 680,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "both",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});

      transition.finished
        .catch(() => {})
        .finally(() => {
          document.documentElement.classList.remove("vt-switching");
        });
    },
    [theme]
  );

  const openAddSheet = useCallback((mode: SheetMode) => {
    setAddSheetMode(mode);
  }, []);

  const closeAddSheet = useCallback(() => {
    setAddSheetMode(null);
  }, []);

  const openPeriodSheet = useCallback(() => {
    setIsPeriodSheetOpen(true);
  }, []);

  const closePeriodSheet = useCallback(() => {
    setIsPeriodSheetOpen(false);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        selectedMonth,
        setSelectedMonth,
        addSheetMode,
        openAddSheet,
        closeAddSheet,
        isPeriodSheetOpen,
        openPeriodSheet,
        closePeriodSheet,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside AppProvider");
  }
  return ctx;
}
