"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";

export interface LiquidGlassTab {
  href: string;
  label: string;
  icon: LucideIcon;
}

export interface LiquidGlassTabBarProps {
  items: LiquidGlassTab[];
  /** Index of the current page, or -1 when no tab is active. */
  activeIndex?: number;
  ariaLabel?: string;
  className?: string;
}

interface Lens {
  left: number;
  width: number;
}

/**
 * Compact liquid-glass tab bar.
 *
 * Adapted from the navbar.md reference for a site header: the sliding lens
 * stays, the 1920×1080 demo stage does not. Five links, real navigation and
 * the Naksa cream/navy/orange palette.
 */
export function LiquidGlassTabBar({
  items,
  activeIndex = -1,
  ariaLabel = "Main",
  className = "",
}: LiquidGlassTabBarProps) {
  const glassRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [lens, setLens] = useState<Lens | null>(null);
  const labelKey = items.map((item) => item.label).join("|");

  useEffect(() => {
    const glass = glassRef.current;
    if (!glass) return;

    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const active = itemRefs.current[activeIndex];
        if (!active) {
          setLens(null);
          return;
        }
        const a = active.getBoundingClientRect();
        const b = glass.getBoundingClientRect();
        setLens({ left: a.left - b.left, width: a.width });
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(glass);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeIndex, labelKey]);

  return (
    <nav className={`site-nav ${className}`} aria-label={ariaLabel}>
      <div ref={glassRef} className="site-nav-glass">
        <span
          className="site-nav-lens"
          aria-hidden="true"
          data-ready={lens ? "true" : "false"}
          style={lens ? { width: lens.width, transform: `translate3d(${lens.left}px, 0, 0)` } : undefined}
        />
        {items.map((item, index) => {
          const Icon = item.icon;
          const current = index === activeIndex;
          return (
            <Link
              key={item.href}
              href={item.href}
              ref={((el) => {
                itemRefs.current[index] = el;
              })}
              className="site-nav-item"
              aria-current={current ? "page" : undefined}
              data-active={current ? "true" : undefined}
            >
              <Icon className="site-nav-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="site-nav-label">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default LiquidGlassTabBar;
