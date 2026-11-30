import { ArrowRightIcon, RestartIcon, WarningIcon } from "./Icons";
import Window from "./Window";
import { RECOVERY_CHECKS } from "../data/recovery";

export type RecoveryStatus = "idle" | "running" | "done";

interface RecoveryPanelProps {
  clueFound: boolean;
  status: RecoveryStatus;
  revealed: number;
  verificationDone: boolean;
  onClose: () => void;
  onStart: () => void;
  onOpenLiner: () => void;
  onOpenReport: () => void;
}

export default function RecoveryPanel({
  clueFound,
  status,
  revealed,
  verificationDone,
  onClose,
  onStart,
  onOpenLiner,
  onOpenReport,
}: RecoveryPanelProps) {
  const locked = !clueFound;
  const running = status === "running";
  const done = verificationDone || status === "done";
  const percent = done ? 100 : Math.round((revealed / RECOVERY_CHECKS.length) * 100);

  const title = locked
    ? "RECOVERY CHECK — EVIDENCE REQUIRED"
    : done
      ? "RECOVERY VERIFICATION — COMPLETE"
      : running
        ? "RECOVERY VERIFICATION — RUNNING"
        : "RECOVERY VERIFICATION — READY";

  return (
    <Window
      title={title}
      path="A:\ARCHIVE\MUSIC"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-mini btn-ghost" onClick={onClose}>
            Close
          </button>
          <span className="spacer" />
          <span className="foot-note">Simulation · verification does not restore audio data</span>
          {locked && (
            <button className="btn btn-mini btn-primary" onClick={onOpenLiner}>
              Open LINER.NOT <ArrowRightIcon />
            </button>
          )}
          {!locked && !done && !running && (
            <button className="btn btn-mini btn-primary" onClick={onStart}>
              <RestartIcon /> Run recovery check
            </button>
          )}
          {done && (
            <button className="btn btn-mini btn-green" onClick={onOpenReport}>
              View recovery report <ArrowRightIcon />
            </button>
          )}
        </>
      }
    >
      <div className="recovery-head">
        <div>
          <p className="kicker">RECOVERY TOOL 1.0 · READ-ONLY</p>
          <h3 className="rc-title" style={{ marginTop: 5 }}>
            {locked ? "HALTED" : done ? "CHECK COMPLETE" : running ? "CHECKING..." : "READY"}
          </h3>
          <p className="rc-sub">
            {locked
              ? "The system found a missing entry, but it cannot verify an identity it does not know."
              : done
                ? "The surviving directory has been verified. The missing audio remains unavailable."
                : running
                  ? "Cross-referencing the surviving manifest. Please wait..."
                  : "Track identity confirmed from the surviving archive liner. Verification may proceed."}
          </p>
        </div>
        <span className={`chip ${locked ? "chip-bad" : done ? "chip-ok" : "chip-warn"}`}>
          {locked ? "Evidence required" : done ? "Verified" : running ? "In progress" : "Evidence logged"}
        </span>
      </div>

      {locked && (
        <div className="recovery-locked">
          <span className="lock-icon" aria-hidden>
            <WarningIcon width={24} height={24} />
          </span>
          <div>
            <div className="recovery-verdict is-warn">
              <h4>Track information — not identified</h4>
              <p>
                A recovery check cannot confirm what the missing file was. Inspect{" "}
                <b>A:\ARCHIVE\MUSIC\LINER.NOT</b> to locate the preserved title, then return here.
              </p>
            </div>
            <div className="evidence-box">
              <span className="ev-label">Possible clue</span>
              <span>
                LINER.NOT · plain-text archive index · 1.2 KB · readable. Open it from the MUSIC
                folder or use the button below.
              </span>
            </div>
          </div>
        </div>
      )}

      {!locked && !done && !running && (
        <div className="evidence-box" style={{ marginBottom: 12, borderStyle: "solid" }}>
          <span className="ev-label">Evidence</span>
          <span>
            LINER.NOT (A:\ARCHIVE\MUSIC) preserves <b>TRACK 05 · THE LAST GOODBYE</b>. This identity
            will be written to the report. The unreadable audio blocks cannot be reconstructed.
          </span>
        </div>
      )}

      <div className="check-legend" aria-hidden>
        <span className="lg is-ok">Verified</span>
        <span className="lg is-warn">Anomaly detected</span>
        <span className="lg is-bad">Unrecoverable</span>
      </div>

      <div className="check-list" aria-live="polite">
        {RECOVERY_CHECKS.map((check, index) => {
          let state: "pending" | "running" | "ok" | "warn" | "bad" = "pending";
          let shown = false;
          if (locked) {
            shown = index < 4;
            state = index === 3 ? "bad" : check.tone;
          } else if (done) {
            shown = true;
            state = check.tone;
          } else if (running) {
            shown = index < revealed;
            state = shown ? check.tone : index === revealed ? "running" : "pending";
          } else {
            shown = index < 5;
            state = "pending";
          }
          if (!shown && !(running && index === revealed)) return null;
          const value = locked
            ? check.locked
            : done
              ? check.ok
              : running
                ? "CHECKING"
                : "PENDING";
          return (
            <div className={`check-line is-${state}`} key={check.id}>
              <span className="cl-mark">{String(index + 1).padStart(2, "0")}</span>
              <span className="cl-label">{check.label}</span>
              <span className="cl-dots" aria-hidden />
              <span className="cl-status">{value}</span>
            </div>
          );
        })}
        {!locked && !done && !running && (
          <div className="check-line is-pending">
            <span className="cl-mark">→</span>
            <span className="cl-label">VERIFICATION HAS NOT RUN YET</span>
            <span className="cl-dots" aria-hidden />
            <span className="cl-status">READY</span>
          </div>
        )}
      </div>

      {(running || done) && (
        <div className="recovery-progress">
          <div className="progress-label">
            <span>{done ? "VERIFICATION COMPLETE" : "CROSS-REFERENCING MANIFEST"}</span>
            <span>{percent}%</span>
          </div>
          <div
            className={`progress-track${done ? "" : ""}`}
            style={{ marginTop: 5 }}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Recovery verification progress"
          >
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}

      <div className={`recovery-verdict ${done ? "is-ok" : "is-warn"}`}>
        <h4>
          {locked
            ? "No recovery result generated"
            : done
              ? "Recovery check complete"
              : running
                ? "Recovery check in progress"
                : "Ready to verify"}
        </h4>
        <p>
          {locked
            ? "This system will not invent an identity for the missing file. Evidence from LINER.NOT is required before a recovery check can complete."
            : done
              ? "The working directory is restored and its surviving files are accessible. The missing file is confirmed as TRACK05.WAV — THE LAST GOODBYE. Its audio data was not recovered and cannot be played. No false recovery has been claimed."
              : "The verification will confirm the directory structure, count the available files, detect the missing entry, and cross-reference the identified title. It will not restore the original audio."}
        </p>
      </div>

      {done && (
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 13 }}>
          <button className="btn btn-primary btn-mini" onClick={onOpenReport}>
            Open final report <ArrowRightIcon />
          </button>
          <button className="btn btn-mini btn-ghost" onClick={onClose}>
            Return to working directory
          </button>
        </div>
      )}
    </Window>
  );
}
