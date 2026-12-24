"use client";

import { Moon, Sun } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { resolvedTheme, systemTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!systemTheme) return;
    // Reinsert the matching icon for browsers that cache the previous selection.
    const favicon = document.querySelector<HTMLLinkElement>(
      `link[rel="icon"][href="/wu-${systemTheme}.svg"]`,
    );
    if (favicon) document.head.appendChild(favicon);
  }, [systemTheme]);

  const dark = mounted && resolvedTheme === "dark";
  const target = dark ? "light" : "dark";
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      aria-label={`Switch to ${target} mode`}
      onClick={() => setTheme(target)}
      className="grid size-11 cursor-pointer place-items-center rounded-full border border-line"
    >
      {mounted && (
        <motion.span
          key={target}
          initial={reduceMotion ? false : { rotate: -35, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.22 }}
        >
          <Icon size={20} strokeWidth={1.5} aria-hidden />
        </motion.span>
      )}
    </button>
  );
}
