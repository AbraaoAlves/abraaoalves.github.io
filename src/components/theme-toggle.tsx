"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLanguage } from "./language-provider";
import { CONTENT } from "@/lib/content";

/** Two-state switch. With no saved choice, next-themes follows the OS. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { lang, mounted } = useLanguage();
  const isDark = resolvedTheme === "dark";
  const pending = React.useRef(false);

  const changeTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (pending.current) return;

    const next = isDark ? "light" : "dark";
    const button = event.currentTarget;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rect = button.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;

    const apply = () => {
      document.documentElement.classList.toggle("dark", next === "dark");
      setTheme(next);
    };

    const startVT = (
      document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
          skipTransition: () => void;
        };
      }
    ).startViewTransition;

    if (!startVT || reduced) {
      apply();
      if (!reduced) {
        const thumb = button.querySelector<HTMLElement>(".theme-toggle__thumb");
        const sun = button.querySelector<SVGSVGElement>(".theme-toggle__sun");
        const moon = button.querySelector<SVGSVGElement>(".theme-toggle__moon");
        const from = isDark ? 28 : 0;
        const to = isDark ? 0 : 28;
        const timing = { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" };
        thumb?.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], timing);
        sun?.animate([{ opacity: isDark ? 0 : 1 }, { opacity: isDark ? 1 : 0 }], timing);
        moon?.animate([{ opacity: isDark ? 1 : 0 }, { opacity: isDark ? 0 : 1 }], timing);
      }
      return;
    }

    pending.current = true;
    const endR = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const vt = startVT.call(document, apply);
    vt.finished.finally(() => { pending.current = false; }).catch(() => {});
    vt.ready
      .then(() => {
        const anim = document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endR}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 620,
            easing: "cubic-bezier(.4,0,.2,1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        const guard = window.setTimeout(() => {
          try { vt.skipTransition(); } catch { /* ignore */ }
        }, 900);
        anim.finished.then(() => window.clearTimeout(guard)).catch(() => {});
      })
      .catch(() => {});
  };

  return (
    <button
      type="button"
      className={`theme-toggle${className ? ` ${className}` : ""}`}
      role="switch"
      aria-label={CONTENT[lang].theme.label}
      aria-checked={mounted && isDark}
      onClick={changeTheme}
    >
      <span className="theme-toggle__thumb" aria-hidden="true">
        <Sun className="theme-toggle__sun" strokeWidth={2} />
        <Moon className="theme-toggle__moon" strokeWidth={2} />
      </span>
    </button>
  );
}
