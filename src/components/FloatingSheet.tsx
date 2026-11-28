import { useEffect, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { useAnimatedPresence } from "@/hooks/useAnimatedPresence";

interface FloatingSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  titleId: string;
  closeLabel?: string;
  children: ReactNode;
}

export default function FloatingSheet({
  open,
  onClose,
  title,
  subtitle,
  titleId,
  closeLabel = "Close sheet",
  children,
}: FloatingSheetProps) {
  const { rendered, visible } = useAnimatedPresence(open, 400);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!rendered) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-open={visible}
      className="fixed inset-0 z-50 flex items-end justify-center px-4 sm:items-center ga-backdrop bg-scrim"
      style={{
        overscrollBehavior: "contain",
        paddingBottom: "max(14px, env(safe-area-inset-bottom, 0px))",
      }}
      onClick={onClose}
    >
      <div
        data-open={visible}
        className="w-full max-w-lg px-5 pt-5 pb-5 shadow-2xl ga-sheet rounded-sheet bg-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3.5">
          <div>
            <h2
              id={titleId}
              className="text-xl font-bold tracking-tight text-ink"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex items-center justify-center rounded-full shrink-0 ga-press ga-press-circle ga-hit-44 ga-btn-frosted h-8 w-8"
          >
            <HugeiconsIcon
              icon={Cancel01Icon}
              size={14}
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
