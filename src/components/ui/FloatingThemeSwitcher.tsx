"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  THEME_COOKIE_NAME,
  THEME_OPTIONS,
  type FrontendTheme,
} from "@/lib/theme-config";

export default function FloatingThemeSwitcher({
  activeTheme,
}: {
  activeTheme: FrontendTheme;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState<FrontendTheme>(activeTheme);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pendingTheme, setPendingTheme] = useState<FrontendTheme | null>(null);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCurrent(activeTheme);
    setPendingTheme(null);
  }, [activeTheme]);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setPinned(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setPinned(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const clearTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearTimer();
    setOpen(true);
  };

  const handleMouseLeave = () => {
    if (pinned) return;
    clearTimer();
    closeTimer.current = setTimeout(() => {
      setOpen(false);
    }, 220);
  };

  const handleToggleClick = () => {
    clearTimer();
    if (open && pinned) {
      setOpen(false);
      setPinned(false);
    } else {
      setOpen(true);
      setPinned(true);
    }
  };

  const handleSelectTheme = async (themeId: FrontendTheme) => {
    if (themeId === current && !isPending) {
      setOpen(false);
      setPinned(false);
      return;
    }

    setPendingTheme(themeId);
    setCurrent(themeId);

    // Set cookie immediately on client for instant server reads
    document.cookie = `${THEME_COOKIE_NAME}=${themeId}; path=/; max-age=${
      60 * 60 * 24 * 365
    }; samesite=lax`;

    try {
      await fetch("/api/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: themeId }),
      });
    } catch {
      // Cookie is already set locally on document.cookie
    }

    startTransition(() => {
      router.refresh();
      setOpen(false);
      setPinned(false);
    });
  };

  const activeMeta =
    THEME_OPTIONS.find((t) => t.id === current) ?? THEME_OPTIONS[0];

  return (
    <div
      ref={containerRef}
      className={`jh-theme-Dock${open ? " is-open" : ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Popover Panel */}
      <div
        id="jh-theme-popover"
        className={`jh-theme-panel${open ? " is-visible" : ""}`}
        role="dialog"
        aria-label="Choose portfolio theme"
        aria-hidden={!open}
      >
        <div className="jh-tp-head">
          <div>
            <span className="jh-tp-eyebrow">Live Experience</span>
            <h3 className="jh-tp-title">Select Portfolio Theme</h3>
          </div>
          <span className="jh-tp-count">{THEME_OPTIONS.length} Editions</span>
        </div>

        <div className="jh-tp-list" role="radiogroup" aria-label="Portfolio themes">
          {THEME_OPTIONS.map((item) => {
            const isSelected = item.id === current;
            const isSwitching = isPending && pendingTheme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isPending}
                onClick={() => handleSelectTheme(item.id)}
                className={`jh-tp-item${isSelected ? " is-active" : ""}${
                  isSwitching ? " is-loading" : ""
                }`}
              >
                {/* Swatch preview */}
                <span className="jh-tp-swatch" aria-hidden="true">
                  <i style={{ background: item.colors[0] }} />
                  <i style={{ background: item.colors[1] }} />
                  <i style={{ background: item.colors[2] }} />
                </span>

                {/* Name + meaningful subtitle */}
                <span className="jh-tp-copy">
                  <span className="jh-tp-row">
                    <strong className="jh-tp-name">{item.name}</strong>
                    <span className="jh-tp-badge">{item.badge}</span>
                  </span>
                  <span className="jh-tp-tagline">{item.tagline}</span>
                  <span className="jh-tp-desc">{item.description}</span>
                </span>

                {/* Status indicator */}
                <span className="jh-tp-check" aria-hidden="true">
                  {isSwitching ? (
                    <span className="jh-tp-spinner" />
                  ) : isSelected ? (
                    "✓"
                  ) : (
                    ""
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="jh-tp-foot">
          <span>Instant switch · Shared live content</span>
          <b>{activeMeta.name}</b>
        </div>
      </div>

      {/* Floating Trigger Button */}
      <button
        type="button"
        className={`jh-theme-fab${open ? " is-active" : ""}${
          isPending ? " is-busy" : ""
        }`}
        onClick={handleToggleClick}
        aria-expanded={open}
        aria-controls="jh-theme-popover"
        aria-label={`Change theme (current: ${activeMeta.name})`}
      >
        <span className="jh-fab-swatches" aria-hidden="true">
          <i style={{ background: activeMeta.colors[0] }} />
          <i style={{ background: activeMeta.colors[1] }} />
          <i style={{ background: activeMeta.colors[2] }} />
        </span>

        <span className="jh-fab-text">
          <small>Theme</small>
          <strong>
            {isPending ? "Switching..." : activeMeta.name}
          </strong>
        </span>

        <span className="jh-fab-caret" aria-hidden="true">
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2.5 7.5L6 4L9.5 7.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      <style jsx global>{`
        .jh-theme-Dock {
          position: fixed;
          right: 22px;
          bottom: 48px;
          z-index: 9990;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          font-family: var(--font-sans), "Geist", system-ui, -apple-system, sans-serif;
          pointer-events: none;
        }

        .jh-theme-fab {
          pointer-events: auto;
          display: inline-flex;
          align-items: center;
          gap: 11px;
          height: 46px;
          padding: 0 15px 0 11px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(12, 12, 14, 0.88);
          color: #f4f4f2;
          backdrop-filter: blur(18px) saturate(150%);
          -webkit-backdrop-filter: blur(18px) saturate(150%);
          box-shadow:
            0 16px 40px -8px rgba(0, 0, 0, 0.65),
            0 0 0 1px rgba(0, 0, 0, 0.4),
            inset 0 1px 0 rgba(255, 255, 255, 0.12);
          cursor: pointer;
          transition:
            transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.22s ease,
            box-shadow 0.22s ease,
            background 0.22s ease;
        }

        .jh-theme-fab:hover,
        .jh-theme-fab.is-active {
          transform: translateY(-2px);
          border-color: rgba(255, 255, 255, 0.34);
          background: rgba(16, 16, 19, 0.96);
          box-shadow:
            0 20px 46px -8px rgba(0, 0, 0, 0.78),
            0 0 0 1px rgba(255, 255, 255, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.18);
        }

        .jh-fab-swatches {
          position: relative;
          display: inline-flex;
          align-items: center;
          padding: 3px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.07);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }

        .jh-fab-swatches i {
          display: block;
          width: 11px;
          height: 11px;
          border-radius: 50%;
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25);
        }

        .jh-fab-swatches i + i {
          margin-left: -3px;
        }

        .jh-fab-text {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          line-height: 1.15;
          text-align: left;
        }

        .jh-fab-text small {
          font-family: var(--font-mono), "Geist Mono", ui-monospace, monospace;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(244, 244, 242, 0.52);
        }

        .jh-fab-text strong {
          font-size: 12.5px;
          font-weight: 600;
          letter-spacing: -0.01em;
          color: #f4f4f2;
          white-space: nowrap;
        }

        .jh-fab-caret {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.07);
          color: rgba(244, 244, 242, 0.72);
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease;
        }

        .jh-theme-fab.is-active .jh-fab-caret {
          transform: rotate(180deg);
          color: #ffffff;
          background: rgba(255, 255, 255, 0.14);
        }

        /* Popover Panel */
        .jh-theme-panel {
          pointer-events: none;
          width: min(356px, calc(100vw - 28px));
          margin-bottom: 12px;
          padding: 14px;
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(11, 11, 13, 0.94);
          color: #f4f4f2;
          backdrop-filter: blur(24px) saturate(160%);
          -webkit-backdrop-filter: blur(24px) saturate(160%);
          box-shadow:
            0 28px 70px -12px rgba(0, 0, 0, 0.82),
            0 0 0 1px rgba(0, 0, 0, 0.5),
            inset 0 1px 0 rgba(255, 255, 255, 0.12);
          opacity: 0;
          transform: translateY(10px) scale(0.97);
          transform-origin: bottom right;
          transition:
            opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .jh-theme-panel.is-visible {
          pointer-events: auto;
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .jh-tp-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          padding: 4px 6px 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.09);
        }

        .jh-tp-eyebrow {
          display: block;
          font-family: var(--font-mono), "Geist Mono", ui-monospace, monospace;
          font-size: 9.5px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(244, 244, 242, 0.48);
          margin-bottom: 3px;
        }

        .jh-tp-title {
          margin: 0;
          font-size: 14px;
          font-weight: 650;
          letter-spacing: -0.015em;
          color: #f4f4f2;
        }

        .jh-tp-count {
          display: inline-flex;
          align-items: center;
          padding: 4px 8px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          font-family: var(--font-mono), "Geist Mono", ui-monospace, monospace;
          font-size: 9.5px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(244, 244, 242, 0.65);
          white-space: nowrap;
        }

        .jh-tp-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin: 10px 0;
        }

        .jh-tp-item {
          display: grid;
          grid-template-columns: 38px 1fr 22px;
          align-items: center;
          gap: 11px;
          width: 100%;
          padding: 10px 11px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.06);
          background: rgba(255, 255, 255, 0.025);
          color: inherit;
          text-align: left;
          cursor: pointer;
          transition:
            background 0.18s ease,
            border-color 0.18s ease,
            transform 0.18s ease;
        }

        .jh-tp-item:hover {
          background: rgba(255, 255, 255, 0.065);
          border-color: rgba(255, 255, 255, 0.18);
          transform: translateX(-1px);
        }

        .jh-tp-item.is-active {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.34);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
        }

        .jh-tp-swatch {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: 1fr 1fr;
          width: 36px;
          height: 36px;
          border-radius: 9px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
        }

        .jh-tp-swatch i:first-child {
          grid-column: 1 / -1;
        }

        .jh-tp-copy {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }

        .jh-tp-row {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .jh-tp-name {
          font-size: 13px;
          font-weight: 650;
          letter-spacing: -0.01em;
          color: #ffffff;
        }

        .jh-tp-badge {
          padding: 1.5px 6px;
          border-radius: 5px;
          background: rgba(255, 255, 255, 0.07);
          border: 1px solid rgba(255, 255, 255, 0.1);
          font-family: var(--font-mono), "Geist Mono", ui-monospace, monospace;
          font-size: 9px;
          font-weight: 500;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: rgba(244, 244, 242, 0.72);
        }

        .jh-tp-tagline {
          font-size: 11px;
          font-weight: 500;
          color: rgba(244, 244, 242, 0.8);
        }

        .jh-tp-desc {
          font-size: 11px;
          line-height: 1.38;
          color: rgba(244, 244, 242, 0.48);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .jh-tp-check {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          font-size: 12px;
          font-weight: 700;
          color: #09090b;
          background: transparent;
        }

        .jh-tp-item.is-active .jh-tp-check {
          background: #f4f4f2;
          color: #09090b;
        }

        .jh-tp-spinner {
          width: 13px;
          height: 13px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.25);
          border-top-color: #ffffff;
          animation: jh-spin 0.65s linear infinite;
        }

        @keyframes jh-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .jh-tp-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 9px 6px 2px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          font-family: var(--font-mono), "Geist Mono", ui-monospace, monospace;
          font-size: 10px;
          color: rgba(244, 244, 242, 0.46);
        }

        .jh-tp-foot b {
          font-weight: 600;
          color: rgba(244, 244, 242, 0.85);
        }

        @media (max-width: 640px) {
          .jh-theme-Dock {
            right: 14px;
            bottom: 44px;
          }
          .jh-theme-fab {
            height: 42px;
            padding: 0 12px 0 9px;
          }
        }
      `}</style>
    </div>
  );
}
