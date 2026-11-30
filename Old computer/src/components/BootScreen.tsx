import { useEffect, useMemo, useRef, useState } from "react";
import { audio } from "../lib/audio";
import { PowerIcon } from "./Icons";

interface BootScreenProps {
  powered: boolean;
  onPower: () => void;
  onStart: () => void;
}

interface BootLine {
  label: string;
  value: string;
  tone?: "ok" | "warn" | "muted";
  head?: boolean;
}

const LINES: BootLine[] = [
  { label: "OCT-486 PERSONAL SYSTEM", value: "BIOS 4.0", head: true },
  { label: "MEMORY CHECK", value: "640K OK", tone: "ok" },
  { label: "DISK DRIVE A:", value: "READY", tone: "ok" },
  { label: "DISK DRIVE B:", value: "NOT PRESENT", tone: "muted" },
  { label: "CACHE SUBSYSTEM", value: "256K OK", tone: "ok" },
  { label: "VGA ADAPTER", value: "1MB OK", tone: "ok" },
  { label: "SYSTEM INITIALIZING...", value: "", head: true },
  { label: "MOUNTING VOLUME", value: "A:\\ARCHIVE" },
  { label: "READING MANIFEST", value: "PRESENT" },
  { label: "ARCHIVE INTEGRITY", value: "INCOMPLETE", tone: "warn" },
  { label: "1 ENTRY REQUIRES ATTENTION", value: "", head: true },
];

export default function BootScreen({ powered, onPower, onStart }: BootScreenProps) {
  const [visible, setVisible] = useState(powered ? LINES.length : 0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    if (!powered) {
      setVisible(0);
      return;
    }
    setVisible(1);
    LINES.slice(1).forEach((_, index) => {
      const id = window.setTimeout(() => setVisible(index + 2), 150 * (index + 1));
      timers.current.push(id);
    });
    return () => timers.current.forEach((id) => window.clearTimeout(id));
  }, [powered]);

  const bars = useMemo(() => Array.from({ length: 12 }, (_, index) => index), []);
  const showCta = visible >= 4;

  if (!powered) {
    return (
      <div className="boot">
        <div className="boot-head" style={{ borderBottomColor: "rgba(255,207,123,.08)" }}>
          <div className="boot-logo">
            <span className="boot-logo-mark" aria-hidden>
              404
            </span>
            <div>
              <h2 style={{ color: "rgba(255,207,123,.55)" }}>INSERT DISK 404</h2>
              <p>PHOSPHOR 4400 · STANDBY</p>
            </div>
          </div>
          <div className="serial">
            DRIVE A: IDLE
            <br />
            CRT-14 / 1997
          </div>
        </div>

        <div className="boot-standby">
          <button
            type="button"
            className="power-ring"
            onClick={() => {
              audio.unlock();
              onPower();
            }}
            aria-label="Power on the computer"
          >
            <PowerIcon />
          </button>
          <div>
            <p className="standby-title">SYSTEM OFFLINE</p>
            <p className="standby-sub">
              This machine has been quiet for a long time.
              <br />
              Switch it on to inspect DRIVE A:
            </p>
          </div>
          <p className="kicker" style={{ letterSpacing: ".2em" }}>
            Press ENTER or click power
          </p>
        </div>

        <div className="boot-cta-row">
          <span className="boot-note">
            FICTIONAL SYSTEM · NO PHYSICAL DISK IS ACCESSED
            <br />
            Simulated archive environment, built for FILE 04-C.
          </span>
          <span className="serial">A:\ — NOT MOUNTED</span>
        </div>
      </div>
    );
  }

  return (
    <div className="boot">
      <div className="boot-head">
        <div className="boot-logo">
          <span className="boot-logo-mark" aria-hidden>
            404
          </span>
          <div>
            <h2>OLD COMPUTER SYSTEM</h2>
            <p>BIOS VERSION 4.0 · FILE 04-C</p>
          </div>
        </div>
        <div className="serial">
          PHOSPHOR 4400
          <br />
          CRT-14 / 1997
        </div>
      </div>

      <div className="boot-log" aria-live="polite">
        {LINES.slice(0, visible).map((line) =>
          line.head ? (
            <div className="line is-head" key={line.label}>
              {line.label}
            </div>
          ) : (
            <div className={`line${line.tone === "ok" ? " is-ok" : ""}`} key={line.label}>
              <span className="lbl">{line.label}</span>
              <span className="leader" aria-hidden />
              <span className={`val${line.tone === "warn" ? " is-warn" : ""}`}>{line.value}</span>
            </div>
          ),
        )}
        {visible < LINES.length && <span className="cursor" aria-hidden />}
      </div>

      <div className="boot-cta-row">
        {showCta ? (
          <button
            className="press-enter"
            onClick={() => {
              audio.open();
              onStart();
            }}
          >
            Press ENTER to start
            <span className="cursor is-big" aria-hidden />
          </button>
        ) : (
          <span className="boot-note">POST IN PROGRESS...</span>
        )}
        <div className="boot-cta-row" style={{ margin: 0, padding: 0, border: 0 }}>
          <div className="boot-progress" aria-hidden>
            {bars.map((bar) => (
              <span key={bar} className={bar < (visible / LINES.length) * bars.length ? "on" : ""} />
            ))}
          </div>
          <span className="serial" style={{ fontSize: 9 }}>
            A:\ARCHIVE
          </span>
        </div>
      </div>

      <p className="boot-note">
        Boot data is simulated. Pressing ENTER skips the POST and mounts the archive.
        <br />
        No real disk, operating system or personal file is accessed.
      </p>
    </div>
  );
}
