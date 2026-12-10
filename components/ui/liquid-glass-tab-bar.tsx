"use client";

import { useEffect, useRef, useState } from "react";

export interface LiquidGlassTabBarProps {
  /** Labels for the tabs. */
  labels?: string[];
  /** Tab selected on mount (0-4). */
  defaultIndex?: number;
  /** Called when a tab is clicked. */
  onChange?: (index: number) => void;
  className?: string;
}

/**
 * Navbar tab bar with all five destinations:
 * - Play, Explore, Stats, Daily, About
 * - Cream/ navy/ orange color palette matching the Naksa website
 * - "Yatra One" display font + "Mukta" sans-serif
 * - Clean minimal design matching site-header-liquid
 * - Responsive and accessible
 */
export function LiquidGlassTabBar({
  labels = ["Play", "Explore", "Stats", "Daily", "About"],
  defaultIndex = 0,
  onChange,
  className = "",
}: LiquidGlassTabBarProps) {
  const [activeIndex, setActiveIndex] = useState(defaultIndex);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    tabRefs.current = [...document.querySelectorAll('.liquid-tab')] as (HTMLButtonElement | null)[];
  }, []);

  const handleSelect = (n: number) => {
    setActiveIndex(n);
    onChange?.(n);
  };

  return (
    <div className={`liquid-tab-bar ${className}`}>
      <style>{`
        :root {
          --cream: #f7f2ea;
          --navy: #1c2b5a;
          --navy-soft: #2b3d73;
          --navy-mute: #5b6789;
          --orange: #ff7a1a;
          --orange-deep: #e8660b;
          --orange-soft: #ffb27a;
          --line: #e2d8d0;
          --line-strong: #1e293b;
          --tab-gap: 2px;
        }

        .lgt {
          position: relative;
          display: flex;
          align-items: center;
          gap: var(--tab-gap);
          justify-content: center;
          height: 68px;
          font-family: "Mukta", ui-sans-serif, system-ui, sans-serif;
          font-size: 13px;
          padding: 0 var(--tab-gap);
          box-sizing: border-box;
        }

        .lgt .tab {
          all: unset;
          cursor: pointer;
          flex: 0 0 calc(20% - var(--tab-gap));
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          padding: 6px 0;
          color: var(--navy-mute);
          transition: color 180ms ease, transform 120ms ease;
          position: relative;
          white-space: nowrap;
          text-align: center;
        }

        .lgt .tab:hover {
          color: var(--navy);
        }

        .lgt .tab.active {
          color: var(--orange-deep);
        }

        .lgt .tab.active::after {
          content: "";
          position: absolute;
          bottom: 2px;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--orange);
          transform: scaleX(1);
          transition: transform 180ms ease;
          margin: 0 auto;
        }

        .lgt .tab::after {
          content: "";
          position: absolute;
          bottom: 2px;
          left: 0;
          right: 0;
          height: 2px;
          background: transparent;
          transform: scaleX(0);
          transition: transform 180ms ease;
          margin: 0 auto;
        }

        .lgt .tab:focus-visible {
          outline: 2px solid var(--orange);
          outline-offset: 4px;
          border-radius: 4px;
        }

        .lgt .tab-label {
          font-family: "Mukta", sans-serif;
          font-weight: 500;
          font-size: 11px;
          letter-spacing: 0.02em;
          line-height: 1.2;
        }

        .lgt .tab-icon {
          width: 20px;
          height: 20px;
          margin-bottom: 1px;
          color: var(--navy-mute);
          transition: color 180ms ease;
          display: block;
        }

        .lgt .tab.active .tab-icon {
          color: var(--orange-deep);
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .lgt .tab {
            transition: none;
          }
          .lgt .tab::after {
            transition: none;
          }
        }

        /* Labels hidden on small screens, reveal on hover/focus */
        @media (max-width: 600px) {
          .lgt .tab-label {
            font-size: 9px;
            opacity: 0;
            transition: opacity 120ms ease;
          }
          .lgt .tab:hover .tab-label,
          .lgt .tab.active .tab-label,
          .lgt .tab:focus-visible .tab-label {
            opacity: 1;
          }
        }
      `}</style>

      <div className="lgt" role="tablist" aria-label="Main navigation">
        {["play", "explore", "stats", "daily", "about"].map((key, i) => {
          const label = labels[i] || labels[0];
          const isActive = activeIndex === i;
          const tabRef = tabRefs.current?.[i];
          return (
            <button
              key={key}
              className={`tab${isActive ? " active" : ""}`}
              aria-selected={isActive}
              role="tab"
              tabIndex={i}
              onClick={() => handleSelect(i)}
              ref={(el) => { if (el) tabRefs.current[i] = el; }}
            >
              <svg
                className="tab-icon"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                {key === "play" && (
                  <path
                    d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {key === "explore" && (
                  <path
                    d="M21 16V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8l14-5z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {key === "stats" && (
                  <path
                    d="M12 2v4l5 5h5v5l-5 5-5-5H2v-5l5-5H2v5L2 12h5v5l5 5v-5H12z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {key === "daily" && (
                  <path
                    d="M12 2v4l5 5h5v5l-5 5-5-5H2v-5l5-5H2v5L2 12h5v5l5 5v-5H12z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {key === "about" && (
                  <path
                    d="M2.8 18.4 8.2 7.1l3.9 6.1 2.6-4.2 6.5 9.4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
              <span className="tab-label">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default LiquidGlassTabBar;