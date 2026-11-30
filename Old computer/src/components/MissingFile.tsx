import { ArrowRightIcon, RestartIcon, WarningIcon } from "./Icons";
import Window from "./Window";
import { MISSING_TRACK_TITLE, type FileEntry } from "../data/filesystem";

interface MissingFileProps {
  entry: FileEntry;
  pathLabel: string;
  clueFound: boolean;
  verificationDone: boolean;
  onClose: () => void;
  onOpenLiner: () => void;
  onRecovery: () => void;
  onOpenReport: () => void;
}

export default function MissingFile({
  entry,
  pathLabel,
  clueFound,
  verificationDone,
  onClose,
  onOpenLiner,
  onRecovery,
  onOpenReport,
}: MissingFileProps) {
  return (
    <Window
      title="DISK ERROR — FILE NOT FOUND"
      path={pathLabel}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-mini btn-ghost" onClick={onClose}>
            Return to files
          </button>
          <span className="spacer" />
          <span className="foot-note">Simulated error · no data generated</span>
          {verificationDone ? (
            <button className="btn btn-mini btn-green" onClick={onOpenReport}>
              <RestartIcon /> Recovery report
            </button>
          ) : clueFound ? (
            <button className="btn btn-mini btn-primary" onClick={onRecovery}>
              <RestartIcon /> Start recovery check
            </button>
          ) : (
            <button className="btn btn-mini btn-primary" onClick={onOpenLiner}>
              Inspect LINER.NOT <ArrowRightIcon />
            </button>
          )}
        </>
      }
    >
      <div className="missing-head">
        <div>
          <p className="big-404" aria-label="Error 404">
            404
            <small>FILE NOT FOUND</small>
          </p>
        </div>
        <div style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: 5, alignItems: "flex-end" }}>
          <span className="chip chip-bad">
            <WarningIcon width={11} height={11} /> Data unavailable
          </span>
          <span className="chip chip-plain">Entry allocated</span>
          <span className="chip chip-plain">0 readable blocks</span>
        </div>
      </div>

      <div className="missing-body">
        <div className="metablock" aria-label="Missing file details">
          <div className="mrow">
            <span>Original file</span>
            <span>{entry.name}</span>
          </div>
          <div className="mrow">
            <span>Location</span>
            <span>{pathLabel}\{entry.name}</span>
          </div>
          <div className="mrow is-bad">
            <span>Data status</span>
            <span>UNAVAILABLE</span>
          </div>
          <div className="mrow">
            <span>Original title</span>
            <span>{clueFound ? MISSING_TRACK_TITLE : "NOT YET IDENTIFIED"}</span>
          </div>
          <div className="mrow">
            <span>Created</span>
            <span>{entry.created}</span>
          </div>
          <div className="mrow">
            <span>Last modified</span>
            <span>{entry.modified}</span>
          </div>
          <div className="mrow">
            <span>File status</span>
            <span style={{ color: "var(--red)" }}>NOT RECOVERED</span>
          </div>
        </div>

        <div className="clue-card">
          <span className="cc-label">Possible clue found</span>
          <span className="cc-file">
            <span aria-hidden>▤</span> LINER.NOT
          </span>
          <p>
            A plain-text archive index survived in the same folder. It may preserve the identity of
            this entry.
          </p>
          <p className="cc-next">
            <b>Next step:</b> inspect LINER.NOT to identify this track.
          </p>
          <button className="btn btn-mini btn-primary" onClick={onOpenLiner}>
            Inspect surviving notes <ArrowRightIcon />
          </button>
        </div>
      </div>

      <div className="doc-warning" style={{ marginTop: 15 }}>
        <b>SYSTEM NOTE:</b> The audio cannot be played or recovered by this simulation. The original
        file remains unavailable. Recovery verification can confirm the surviving directory and the
        track's preserved title — nothing more.
      </div>
    </Window>
  );
}
