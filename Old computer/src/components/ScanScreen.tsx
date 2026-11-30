import { useEffect, useRef, useState } from "react";
import { FOUND_COUNT, MISSING_COUNT } from "../data/filesystem";
import { audio } from "../lib/audio";
import { ArrowRightIcon, WarningIcon } from "./Icons";

interface ScanScreenProps {
  onContinue: () => void;
  onReady: () => void;
}

interface LogRow {
  at: number;
  label: string;
  value: string;
  tone?: "ok" | "bad";
}

const LOG: LogRow[] = [
  { at: 4, label: "MOUNT DRIVE A:", value: "OK", tone: "ok" },
  { at: 18, label: "CHECKING DIRECTORIES...", value: "04 FOLDERS", tone: "ok" },
  { at: 36, label: "CHECKING FILE SYSTEM...", value: "OK", tone: "ok" },
  { at: 56, label: "CHECKING ARCHIVE...", value: "10 ENTRIES", tone: "ok" },
  { at: 76, label: "VERIFYING MANIFEST...", value: "09 / 10 MATCH" },
  { at: 94, label: "SCAN COMPLETE.", value: "1 ANOMALY", tone: "bad" },
];

export default function ScanScreen({ onContinue, onReady }: ScanScreenProps) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const readyRef = useRef(false);

  useEffect(() => {
    let current = 0;
    const timer = window.setInterval(() => {
      current = Math.min(100, current + (current < 82 ? 7 : 4));
      setProgress(current);
      if (current % 18 < 7 && current < 100) audio.scanTick();
      if (current >= 100) {
        window.clearInterval(timer);
        setDone(true);
        if (!readyRef.current) {
          readyRef.current = true;
          audio.warning();
          onReady();
        }
      }
    }, 115);
    return () => window.clearInterval(timer);
  }, [onReady]);

  const visibleRows = LOG.filter((row) => progress >= row.at);

  return (
    <div className="scan">
      <div className="scan-head">
        <div>
          <p className="kicker">DISK TOOL 2.1 / WRITE-PROTECTED</p>
          <h2 className="scan-title" style={{ marginTop: 5 }}>
            SCANNING DRIVE A:
          </h2>
        </div>
        <div style={{ textAlign: "right" }}>
          <span className={`chip ${done ? "chip-bad" : "chip-warn"}`}>
            {done ? "1 ANOMALY" : "IN PROGRESS"}
          </span>
          <p className="kicker" style={{ marginTop: 6 }}>
            VOLUME 01 / ARCHIVE
          </p>
        </div>
      </div>

      <div className="scan-grid">
        <div className="disk-visual" aria-hidden>
          <div className="platter">
            <span className="arm" />
          </div>
          <div className="dv-label">
            DRIVE A:
            <br />
            1.44 MB / READ ONLY
            <br />
            <span style={{ color: "var(--amber)" }}>{progress}% INDEXED</span>
          </div>
        </div>

        <div className="scan-body">
          <div>
            <div className="progress-label">
              <span>CHECKING DIRECTORIES...</span>
              <span>{progress}%</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Disk inspection progress"
              style={{ marginTop: 5 }}
            >
              <div
                className={`progress-fill${done ? " is-warn" : ""}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="scan-log" aria-live="polite">
            {visibleRows.map((row) => (
              <div className="row" key={row.label}>
                <span>{row.label}</span>
                <span className={`val${row.tone === "ok" ? " is-ok" : row.tone === "bad" ? " is-bad" : ""}`}>
                  {row.value}
                </span>
              </div>
            ))}
            {!done && <span className="cursor" aria-hidden />}
          </div>

          <div className="scan-found">
            <div className="stat-cell">
              <span className="label">Files found</span>
              <span className="value">{String(FOUND_COUNT).padStart(2, "0")}</span>
            </div>
            <div className="stat-cell">
              <span className="label">Files missing</span>
              <span className="value is-bad">{String(MISSING_COUNT).padStart(2, "0")}</span>
            </div>
          </div>
        </div>
      </div>

      {done && (
        <div className="scan-warning warn-box">
          <span className="warning-icon" aria-hidden>
            <WarningIcon width={18} height={18} />
          </span>
          <div>
            <h3>Warning — one file is not found</h3>
            <p>
              <b>A:\ARCHIVE\MUSIC\TRACK05.WAV</b> has a surviving directory entry, but its data
              blocks cannot be read. 9 of 10 files remain available. The rest of the archive is
              browsable.
            </p>
          </div>
        </div>
      )}

      <div className="scan-foot">
        <p className="note">
          This inspection is a simulation using predefined archive metadata. Continue to open the
          working directory and locate the anomaly.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => {
            audio.open();
            onContinue();
          }}
          disabled={!done}
        >
          {done ? "Continue to desktop" : "Scanning..."}
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}
