import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "./Icons";

interface WindowProps {
  title: string;
  path?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: "default" | "wide" | "narrow";
  labelId?: string;
}

/**
 * A retro dialog inside the CRT. Keeps focus inside the screen, restores focus
 * on close, and lets clicks on the dimmed backdrop dismiss it.
 */
export default function Window({
  title,
  path,
  onClose,
  children,
  footer,
  size = "default",
  labelId = "window-title",
}: WindowProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<Element | null>(null);

  useEffect(() => {
    previousFocus.current = document.activeElement;
    panelRef.current?.focus();
    return () => {
      if (previousFocus.current instanceof HTMLElement) previousFocus.current.focus();
    };
  }, []);

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={`retro-window${size === "wide" ? " is-wide" : size === "narrow" ? " is-narrow" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key !== "Tab" || !panelRef.current) return;
          const focusables = Array.from(
            panelRef.current.querySelectorAll<HTMLElement>(
              "button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex='-1'])",
            ),
          );
          if (focusables.length === 0) {
            event.preventDefault();
            return;
          }
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const active = document.activeElement;
          if (event.shiftKey && (active === first || active === panelRef.current)) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        <div className="window-bar">
          <span className="window-dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <span className="window-title" id={labelId}>
            {title}
          </span>
          {path && <span className="window-path">{path}</span>}
          <button className="window-close" onClick={onClose} aria-label="Close window">
            <CloseIcon width={12} height={12} />
          </button>
        </div>
        <div className="window-body">{children}</div>
        {footer && <div className="window-foot">{footer}</div>}
      </div>
    </div>
  );
}
