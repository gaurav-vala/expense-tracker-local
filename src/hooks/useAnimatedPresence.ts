import { useEffect, useState } from "react";

/**
 * Keeps a dialog/sheet mounted through its CSS exit transition while
 * remaining interruptible if reopened mid-exit.
 */
export function useAnimatedPresence(isOpen: boolean, exitMs = 190) {
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      let raf2: number | null = null;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2 !== null) cancelAnimationFrame(raf2);
      };
    }

    setVisible(false);
    const timeoutId = setTimeout(() => {
      setRendered(false);
    }, exitMs);

    return () => clearTimeout(timeoutId);
  }, [isOpen, exitMs]);

  return { rendered, visible };
}
