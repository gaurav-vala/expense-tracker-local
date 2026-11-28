import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { useAppContext } from "@/lib/appContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useAppContext();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      aria-pressed={theme === "light"}
      className="flex items-center justify-center rounded-full shrink-0 ga-press ga-press-circle ga-hit-44 ga-btn-header h-8 w-8"
    >
      <HugeiconsIcon
        icon={theme === "dark" ? Sun03Icon : Moon02Icon}
        size={15}
        strokeWidth={2}
        aria-hidden="true"
      />
    </button>
  );
}
