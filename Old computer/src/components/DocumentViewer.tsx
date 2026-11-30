import { ArrowRightIcon, RestartIcon, WarningIcon } from "./Icons";
import Window from "./Window";
import { MISSING_TRACK_TITLE, type FileEntry } from "../data/filesystem";

interface DocumentViewerProps {
  entry: FileEntry;
  pathLabel: string;
  clueFound: boolean;
  verificationDone: boolean;
  onClose: () => void;
  onOpenLiner: () => void;
  onRecovery: () => void;
  onOpenReport: () => void;
}

const TITLES: Record<string, string> = {
  liner: "NOTEPAD.EXE — LINER.NOT",
  diary: "NOTEPAD.EXE — DIARY.TXT",
  letter: "NOTEPAD.EXE — LETTER.TXT",
  config: "SYSEDIT.EXE — CONFIG.SYS",
  savegame: "HEXVIEW.EXE — SAVEGAME.DAT",
};

const TRACKS = [
  { no: "01", title: "MORNING DRIVE", state: "available" },
  { no: "02", title: "STATIC DREAMS", state: "available" },
  { no: "03", title: "BLUE NEON", state: "available" },
  { no: "04", title: "LAST TRANSMISSION", state: "available" },
  { no: "05", title: "THE LAST GOODBYE", state: "missing" },
];

export default function DocumentViewer({
  entry,
  pathLabel,
  clueFound,
  verificationDone,
  onClose,
  onOpenLiner,
  onRecovery,
  onOpenReport,
}: DocumentViewerProps) {
  const isLiner = entry.docType === "liner";
  const canContinue = entry.docType === "diary" || entry.docType === "letter";

  return (
    <Window
      title={TITLES[entry.docType ?? ""] ?? "NOTEPAD.EXE"}
      path={pathLabel}
      onClose={onClose}
      size={isLiner ? "wide" : "default"}
      footer={
        <>
          <button className="btn btn-mini btn-ghost" onClick={onClose}>
            Close file
          </button>
          {canContinue && (
            <button className="btn btn-mini" onClick={onOpenLiner}>
              Open LINER.NOT <ArrowRightIcon />
            </button>
          )}
          <span className="spacer" />
          <span className="foot-note">Simulated document · {entry.size}</span>
          {isLiner && verificationDone && (
            <button className="btn btn-mini btn-green" onClick={onOpenReport}>
              <RestartIcon /> View recovery report
            </button>
          )}
          {isLiner && clueFound && !verificationDone && (
            <button className="btn btn-mini btn-primary" onClick={onRecovery}>
              Start recovery check <ArrowRightIcon />
            </button>
          )}
        </>
      }
    >
      <div className="doc-head">
        <h3 className="doc-title">{isLiner ? "ARCHIVE LINER NOTES" : entry.name.replace(".TXT", "").replace(".DAT", "").replace(".SYS", "")}</h3>
        <div className="doc-meta">
          <span>{entry.name}</span>
          <span>{entry.size}</span>
          <span>Modified {entry.modified}</span>
          <span className="green">READ ONLY</span>
        </div>
      </div>

      {isLiner ? (
        <div className="doc-body">
          <div className="liner-table" role="table" aria-label="Archive track index">
            {TRACKS.map((track) => (
              <div
                key={track.no}
                className={`liner-row${track.state === "missing" ? " is-missing" : ""}`}
                role="row"
              >
                <span className="ln">TRACK {track.no}</span>
                <span className="lnm">{track.title}</span>
                <span className="lstate">{track.state === "missing" ? "DATA NOT FOUND" : "PRESERVED"}</span>
              </div>
            ))}
          </div>

          <div className="doc-warning">
            <b>WARNING:</b> TRACK 05 DATA NOT FOUND.
            <br />
            ORIGINAL TITLE PRESERVED.
            <br />
            --------------------------------
            <br />
            END OF FILE
          </div>

          <div className="clue-bar">
            <span className="ic" aria-hidden>
              ✓
            </span>
            <span>
              Clue logged · Track 05 identity: <b>{MISSING_TRACK_TITLE}</b>. The title is preserved;
              the audio data is not.
            </span>
          </div>

          <div className="title-banner" role="note" aria-label="Recovered identity of the missing track">
            <span className="tb-label">Identity recovered — original title of Track 05</span>
            <span className="tb-title">{MISSING_TRACK_TITLE}</span>
            <span className="tb-sub">Preserved in LINER.NOT · audio data not recovered</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="stamp">Preserved copy</span>
            <p className="kicker">A:\ARCHIVE\MUSIC\LINER.NOT · END OF FILE</p>
          </div>
        </div>
      ) : (
        <div className="doc-body">
          <pre className="doc-pre">{entry.content}</pre>
          {entry.docType === "diary" && (
            <div className="clue-bar">
              <span className="ic" aria-hidden>
                i
              </span>
              <span>
                This journal refers to a missing fifth track. The archive liner holds the preserved
                index — <b>LINER.NOT</b>.
              </span>
            </div>
          )}
          {entry.docType === "config" && (
            <div className="doc-warning" style={{ borderColor: "var(--line)", background: "rgba(255,207,123,.04)", color: "var(--muted)" }}>
              <b style={{ color: "var(--amber)" }}>NOTE:</b> VERIFY=ON. The archive manifest is
              registered at A:\ARCHIVE\MUSIC\LINER.NOT. Verification can identify a missing file's
              title, but cannot restore unreadable data blocks.
            </div>
          )}
          <span className="stamp">Read-only copy</span>
        </div>
      )}

      {entry.status === "missing" && (
        <p style={{ marginTop: 12, display: "flex", gap: 7, alignItems: "center", color: "var(--red)", fontSize: 9 }}>
          <WarningIcon width={13} height={13} /> This document is marked missing.
        </p>
      )}
    </Window>
  );
}
