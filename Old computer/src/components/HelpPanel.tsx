import { RestartIcon } from "./Icons";
import Window from "./Window";

export interface InvestigationProgress {
  missingViewed: boolean;
  clueFound: boolean;
  verificationDone: boolean;
  reportSeen: boolean;
}

interface HelpPanelProps {
  onClose: () => void;
  onRestart: () => void;
  progress: InvestigationProgress;
}

const KEYS = [
  { keys: ["↑", "↓"], action: "Select previous / next item" },
  { keys: ["←"], action: "Go to parent folder (or leave overlay)" },
  { keys: ["→"], action: "Open the selected folder or panel" },
  { keys: ["⏎"], action: "Open selected file or folder" },
  { keys: ["⌫"], action: "Return to previous directory" },
  { keys: ["ESC"], action: "Close the current preview or overlay" },
  { keys: ["H"], action: "Return to the archive root A:\\" },
  { keys: ["R"], action: "Open recovery information" },
  { keys: ["S"], action: "Open sound & display settings" },
];

const OBJECTIVES = [
  { label: "Locate the missing file", hint: "Open TRACK05.WAV in A:\\ARCHIVE\\MUSIC" },
  { label: "Find its original identity", hint: "Inspect the surviving LINER.NOT" },
  { label: "Verify the surviving archive", hint: "Run the recovery check (R)" },
  { label: "Generate the recovery report", hint: "Open the final report" },
];

export default function HelpPanel({ onClose, onRestart, progress }: HelpPanelProps) {
  const doneFlags = [progress.missingViewed, progress.clueFound, progress.verificationDone, progress.reportSeen];

  return (
    <Window
      title="SYSTEM HELP — CONTROLS & NOTICE"
      path="HELP.HLP"
      onClose={onClose}
      size="wide"
      footer={
        <>
          <button className="btn btn-mini btn-ghost" onClick={onClose}>
            Close help
          </button>
          <span className="spacer" />
          <span className="foot-note">You can complete the experience with mouse or touch alone.</span>
          <button className="btn btn-mini btn-danger" onClick={onRestart}>
            <RestartIcon /> Restart computer
          </button>
        </>
      }
    >
      <div className="doc-head">
        <h3 className="doc-title">READ ME FIRST</h3>
        <div className="doc-meta">
          <span>INSERT DISK 404</span>
          <span>SYSTEM HELP</span>
          <span className="green">FILE 04-C</span>
        </div>
      </div>

      <div className="help-grid">
        <div>
          <p className="panel-label" style={{ marginBottom: 7 }}>
            Keyboard map
          </p>
          <div className="keymap">
            {KEYS.map((row) => (
              <div className="keymap-row" key={row.action}>
                <span className="keys">
                  {row.keys.map((key) => (
                    <kbd className="kbd" key={key}>
                      {key}
                    </kbd>
                  ))}
                </span>
                <span>{row.action}</span>
              </div>
            ))}
            <div className="keymap-row">
              <span className="keys">
                <kbd className="kbd">CLICK</kbd>
              </span>
              <span>Mouse: single click selects, double click opens</span>
            </div>
            <div className="keymap-row">
              <span className="keys">
                <kbd className="kbd">TAP</kbd>
              </span>
              <span>Touch: tap selects, then use the visible Open button</span>
            </div>
          </div>

          <p className="panel-label" style={{ margin: "16px 0 7px" }}>
            Investigation objectives
          </p>
          <div className="obj-list">
            {OBJECTIVES.map((objective, index) => {
              const done = doneFlags[index];
              return (
                <div className={`obj-item${done ? " is-done" : ""}`} key={objective.label}>
                  <span className="obj-check" aria-hidden>
                    {done ? "✓" : index + 1}
                  </span>
                  <span className="obj-item-text">
                    <b>{objective.label}</b>
                    <span>{objective.hint}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="help-copy">
          <p>
            <b>Your task.</b> The disk scan found nine files and one anomaly. Explore DRIVE A:,
            open the music volume, and inspect the unreadable entry. The surviving notes may
            preserve its identity.
          </p>
          <p>
            Once evidence has been found, open <b>RECOVERY</b> and run the verification check. The
            report will describe what survived and what did not.
          </p>
          <p>
            <b>No typing required.</b> Every action is available from the on-screen buttons. The
            keyboard is a shortcut, never a requirement. Arrow keys move the file selection and
            focus stays visible.
          </p>
          <p>
            <b>Sound.</b> Press <b>S</b> (or use SETTINGS) to adjust the master volume, mute, and
            per-category levels — system, keyboard, disk, error, ambient hum and music previews.
            A test button plays one sound from each category. Settings are saved automatically.
          </p>
          <p className="kicker" style={{ marginTop: 12 }}>
            Folder map: A:\ARCHIVE contains MUSIC, DOCUMENTS, GAMES and SYSTEM. A:\RECYCLE.BIN is
            empty but never a dead end — use Back or Home.
          </p>

          <div className="disclaimer-box">
            <b>SIMULATION NOTICE</b>
            <br />
            This is a fictional 1997 computer created for FILE 04-C. It does not access your
            computer, scan real disks, read personal files or recover deleted audio. All files,
            errors and recovery results are predefined or generated for storytelling. Simulated
            audio previews are synthesized by your browser.
          </div>
        </div>
      </div>
    </Window>
  );
}
