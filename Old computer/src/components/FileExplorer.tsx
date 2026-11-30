import { useEffect } from "react";
import { FOUND_COUNT, MISSING_COUNT, type FileEntry, breadcrumb } from "../data/filesystem";
import { audio } from "../lib/audio";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  HomeIcon,
  InfoIcon,
  RestartIcon,
  SearchIcon,
  SettingsIcon,
} from "./Icons";
import Inspector from "./Inspector";

export interface ObjectiveState {
  index: number;
  total: number;
  label: string;
  done: number;
  complete: boolean;
}

interface FileExplorerProps {
  path: string[];
  entries: FileEntry[];
  selected: FileEntry | undefined;
  clueFound: boolean;
  verificationDone: boolean;
  reportSeen: boolean;
  playingId: string | null;
  objective: ObjectiveState;
  onSelect: (id: string) => void;
  onOpen: (entry: FileEntry) => void;
  onNavigate: (path: string[]) => void;
  onBack: () => void;
  onHome: () => void;
  onRecovery: () => void;
  onHelp: () => void;
  onSettings: () => void;
  onOpenClue: () => void;
  onPlay: (entry: FileEntry) => void;
  onStop: () => void;
  onOpenReport: () => void;
}

const treeNodes: { label: string; path: string[]; badge?: string; isBad?: boolean }[] = [
  { label: "ARCHIVE", path: ["ARCHIVE"], badge: "4 DIRS" },
  { label: "MUSIC", path: ["ARCHIVE", "MUSIC"], badge: "1 MISSING", isBad: true },
  { label: "DOCUMENTS", path: ["ARCHIVE", "DOCUMENTS"], badge: "2" },
  { label: "GAMES", path: ["ARCHIVE", "GAMES"], badge: "1" },
  { label: "SYSTEM", path: ["ARCHIVE", "SYSTEM"], badge: "1" },
  { label: "RECYCLE.BIN", path: ["RECYCLE.BIN"], badge: "0" },
];

function statusChip(entry: FileEntry) {
  if (entry.status === "missing") return <span className="chip chip-bad">Missing</span>;
  if (entry.kind === "folder") return <span className="chip chip-plain">Dir</span>;
  return <span className="chip chip-ok">Available</span>;
}

function kindLabel(entry: FileEntry): string {
  if (entry.kind === "folder") return "Folder";
  if (entry.kind === "audio") return "WAV audio";
  if (entry.kind === "note") return "Liner note";
  if (entry.kind === "data") return "Binary data";
  if (entry.kind === "system") return "System file";
  return "Text document";
}

export default function FileExplorer({
  path,
  entries,
  selected,
  clueFound,
  verificationDone,
  reportSeen,
  playingId,
  objective,
  onSelect,
  onOpen,
  onNavigate,
  onBack,
  onHome,
  onRecovery,
  onHelp,
  onSettings,
  onOpenClue,
  onPlay,
  onStop,
  onOpenReport,
}: FileExplorerProps) {
  const isRoot = path.length === 0;
  const selectedIndex = selected ? entries.findIndex((entry) => entry.id === selected.id) : -1;

  useEffect(() => {
    if (!selected) return;
    const node = document.getElementById(`file-row-${selected.id}`);
    node?.scrollIntoView({ block: "nearest" });
  }, [selected, path]);

  const step2Done = clueFound;
  const step3Done = verificationDone;

  return (
    <div className="desk">
      <div className="menubar">
        <div className="menubar-left">
          <button className="menu-btn" onClick={onHome} title="Return to A:\ (H)">
            <HomeIcon /> Home <span className="key">H</span>
          </button>
          <button
            className="menu-btn"
            onClick={() => onNavigate(["ARCHIVE", "MUSIC"])}
            title="Open A:\ARCHIVE\MUSIC"
          >
            <SearchIcon /> Investigate
          </button>
          <button
            className={`menu-btn${clueFound ? " is-active" : ""}`}
            onClick={onRecovery}
            title="Open recovery information (R)"
          >
            <RestartIcon /> Recovery <span className="key">R</span>
          </button>
          <button className="menu-btn" onClick={onHelp} title="Controls and system information">
            <InfoIcon /> Help
          </button>
          <button className="menu-btn" onClick={onSettings} title="Sound and display settings (S)">
            <SettingsIcon /> Settings <span className="key">S</span>
          </button>
        </div>
        <div className="menubar-right">
          <span className="drive-chip">DRIVE A: · WRITE-PROTECTED</span>
          <span className="clock">
            11.14.97 <span className="colon">·</span> 03:14
          </span>
        </div>
      </div>

      <div className="desk-top">
        <div className="desk-brand">
          <h2 className="desk-title">
            INSERT DISK <span className="title-404">404</span>
          </h2>
          <p className="desk-sub">
            <span>DRIVE A:</span>
            <span className="sep">/</span>
            <span>WORKING ARCHIVE · VOL.01</span>
            <span className="sep">/</span>
            <span className={clueFound ? "green" : "red"}>
              STATUS: {verificationDone ? "RESTORED" : clueFound ? "READY TO VERIFY" : "INCOMPLETE"}
            </span>
          </p>
        </div>
        <div className="steps" aria-label="Recovery progress">
          <div className="step is-done">
            <span className="dot" aria-hidden>
              ✓
            </span>
            <span>Scan</span>
          </div>
          <button
            type="button"
            className={`step status-toggle${step2Done ? " is-done" : " is-current"}`}
            onClick={() => onNavigate(["ARCHIVE", "MUSIC"])}
            title="Open the music folder and inspect LINER.NOT"
          >
            <span className="dot" aria-hidden>
              {step2Done ? "✓" : "2"}
            </span>
            <span>Locate clue</span>
          </button>
          <button
            type="button"
            className={`step status-toggle${step3Done ? " is-done" : step2Done ? " is-current" : ""}`}
            onClick={onRecovery}
            title="Open recovery information"
          >
            <span className="dot" aria-hidden>
              {step3Done ? "✓" : "3"}
            </span>
            <span>Verify</span>
          </button>
        </div>
      </div>

      <div className={`objective-strip${objective.complete ? " is-complete" : ""}`} aria-live="polite">
        <span className="obj-mark" aria-hidden>
          {objective.complete ? "✓" : "▸"}
        </span>
        <span className="obj-label">
          {objective.complete ? "Investigation" : `Objective ${objective.index}/${objective.total}`}
        </span>
        <span className="obj-text">{objective.label}</span>
        <span className="obj-segs" aria-hidden>
          {Array.from({ length: objective.total }, (_, i) => (
            <i key={i} className={i < objective.done ? "on" : ""} />
          ))}
        </span>
      </div>

      <div className="pathbar">
        <div className="pathnav">
          <button className="path-btn" onClick={onBack} disabled={isRoot} aria-label="Go to parent folder (Backspace)">
            <ArrowLeftIcon /> Back
          </button>
          <button className="path-btn" onClick={onHome} disabled={isRoot} aria-label="Go to root directory (H)">
            <HomeIcon /> Root
          </button>
        </div>
        <nav className="crumbs" aria-label="Current directory">
          <button className={`crumb${isRoot ? " is-current" : ""}`} onClick={onHome}>
            A:\
          </button>
          {path.map((segment, index) => {
            const current = index === path.length - 1;
            return (
              <span key={segment} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                <span className="crumb-sep" aria-hidden>
                  ›
                </span>
                <button
                  className={`crumb${current ? " is-current" : ""}`}
                  onClick={() => onNavigate(path.slice(0, index + 1))}
                  aria-current={current ? "page" : undefined}
                >
                  {segment}
                </button>
              </span>
            );
          })}
        </nav>
        <div className="path-meta">
          <span className={`chip ${verificationDone ? "chip-ok" : "chip-bad"}`}>
            {verificationDone ? "Verified" : `${MISSING_COUNT} Missing`}
          </span>
          <button
            className="btn btn-primary btn-mini path-open"
            disabled={!selected}
            onClick={() => {
              if (!selected) return;
              audio.open();
              onOpen(selected);
            }}
          >
            {selected?.status === "missing"
              ? "View error"
              : selected?.kind === "folder"
                ? "Open folder"
                : selected?.kind === "audio"
                  ? "Open player"
                  : "Open"}
            <ArrowRightIcon />
          </button>
        </div>
      </div>

      <div className="desk-main">
        <aside className="panel tree" aria-label="Archive index">
          <p className="panel-label">Archive index</p>
          <div className="tree-list">
            <button className={`tree-node${isRoot ? " is-active" : ""}`} onClick={onHome}>
              <span className="glyph">▣</span> A:\
              <span className="badge is-count">{MISSING_COUNT}!</span>
            </button>
            <div className="tree-line">├─ ARCHIVE</div>
            {treeNodes
              .filter((node) => node.path[0] === "ARCHIVE")
              .map((node) => {
                const active = node.path.join("/") === path.join("/");
                return (
                  <button
                    key={node.label}
                    className={`tree-node${active ? " is-active" : ""}`}
                    onClick={() => onNavigate(node.path)}
                  >
                    <span className="glyph">▸</span> {node.label}
                    <span className={`badge${node.isBad ? " is-bad" : ""}`}>{node.badge}</span>
                  </button>
                );
              })}
            <div className="tree-line">└─ RECYCLE.BIN</div>
            <button
              className={`tree-node${path.join("/") === "RECYCLE.BIN" ? " is-active" : ""}`}
              onClick={() => onNavigate(["RECYCLE.BIN"])}
            >
              <span className="glyph">▸</span> RECYCLE.BIN
              <span className="badge">0</span>
            </button>
          </div>

          <div className="volume-card">
            <div className="vrow">
              <span>Volume</span>
              <b>ARCHIVE_01</b>
            </div>
            <div className="vrow">
              <span>Disk health</span>
              <b>94%</b>
            </div>
            <div className="health-bar" aria-hidden>
              <span />
            </div>
            <div className="vrow">
              <span>Files</span>
              <b>
                {FOUND_COUNT}/{FOUND_COUNT + MISSING_COUNT}
              </b>
            </div>
            <div className="vrow">
              <span>Evidence</span>
              <b className={clueFound ? "green" : "red"}>{clueFound ? "LOGGED" : "PENDING"}</b>
            </div>
            <button className="btn btn-mini btn-green verify-btn" onClick={onRecovery}>
              <RestartIcon /> {verificationDone ? "View report" : "Verify recovery"}
            </button>
          </div>
        </aside>

        <section className="panel listing" aria-label="Directory contents">
          <div className="listing-toolbar">
            <span className="tl">
              DIRECTORY <b>{isRoot ? "A:\\" : `A:\\${path.join("\\")}\\`}</b>
            </span>
            <span className="spacer" />
            <span className="tl">
              <b>{entries.length}</b> {entries.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          <div className="table-head" aria-hidden>
            <span>·</span>
            <span>Name</span>
            <span className="col-type">Type</span>
            <span className="num col-size">Size</span>
            <span className="num">Status</span>
          </div>

          <div
            className="rows"
            id="file-listbox"
            role="listbox"
            aria-label={`Files in ${breadcrumb(path)}`}
            aria-activedescendant={selected ? `file-row-${selected.id}` : undefined}
            tabIndex={0}
          >
            {entries.length === 0 ? (
              <div className="empty-state">
                <p className="es-title">DIRECTORY EMPTY</p>
                <p>
                  0 objects. This folder was emptied on 11.17.1997. No recoverable items remain —
                  use BACK or HOME to return to the archive.
                </p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                  <button className="btn btn-mini" onClick={onBack}>
                    <ArrowLeftIcon /> Back
                  </button>
                  <button className="btn btn-mini btn-primary" onClick={onHome}>
                    <HomeIcon /> Home
                  </button>
                </div>
              </div>
            ) : (
              entries.map((entry) => {
                const active = selected?.id === entry.id;
                const missing = entry.status === "missing";
                return (
                  <div
                    key={entry.id}
                    id={`file-row-${entry.id}`}
                    role="option"
                    aria-selected={active}
                    tabIndex={-1}
                    className={`file-row${active ? " is-selected" : ""}${missing ? " is-missing" : ""}`}
                    onClick={() => {
                      onSelect(entry.id);
                      audio.move();
                    }}
                    onDoubleClick={() => {
                      audio.open();
                      onOpen(entry);
                    }}
                  >
                    <span className={`glyph${entry.kind === "folder" ? " is-folder" : ""}`} aria-hidden>
                      {entry.kind === "folder" ? "▣" : missing ? "✕" : "·"}
                    </span>
                    <span className="row-name">
                      <span className="nm">
                        {entry.kind === "folder" ? `${entry.name}/` : entry.name}
                        {missing && <span className="row-hotkey"> ◂ unreadable</span>}
                      </span>
                    </span>
                    <span className="row-type col-type">
                      {entry.kind === "folder" ? "DIR" : entry.name.split(".").pop()}
                    </span>
                    <span className="row-size col-size">{entry.size}</span>
                    <span className="row-status">{statusChip(entry)}</span>
                  </div>
                );
              })
            )}
          </div>

          {isRoot && (
            <div className="anomaly-strip">
              <span className="a-mark">!</span>
              <span>Anomaly report: TRACK05.WAV · A:\ARCHIVE\MUSIC</span>
              <button className="a-btn" onClick={() => onNavigate(["ARCHIVE", "MUSIC"])}>
                Locate
              </button>
            </div>
          )}
          {path.join("/") === "ARCHIVE/MUSIC" && (
            <div
              className="anomaly-strip"
              style={
                clueFound
                  ? { borderColor: "rgba(157,255,122,.34)", background: "rgba(157,255,122,.055)", color: "#c6f0b4" }
                  : undefined
              }
            >
              <span className="a-mark" style={clueFound ? { color: "var(--green)" } : undefined}>
                {clueFound ? "✓" : "!"}
              </span>
              <span>
                {clueFound
                  ? "Clue logged · original title: THE LAST GOODBYE"
                  : "1 entry unreadable · consult LINER.NOT"}
              </span>
              <button
                className="a-btn"
                style={clueFound ? { borderColor: "rgba(157,255,122,.4)", color: "var(--green)" } : undefined}
                onClick={clueFound ? onRecovery : onOpenClue}
              >
                {clueFound ? "Verify" : "Read note"}
              </button>
            </div>
          )}
          {path.join("/") === "ARCHIVE/MUSIC" && verificationDone && (
            <div className="anomaly-strip" style={{ borderColor: "rgba(157,255,122,.34)", background: "rgba(157,255,122,.055)" }}>
              <span className="a-mark" style={{ color: "var(--green)" }}>
                ✓
              </span>
              <span style={{ color: "#c6f0b4" }}>Recovery verification complete · report available</span>
              <button className="a-btn" style={{ borderColor: "rgba(157,255,122,.4)", color: "var(--green)" }} onClick={onOpenReport}>
                Report
              </button>
            </div>
          )}
        </section>

        <Inspector
          entries={entries}
          selected={selected}
          index={selectedIndex}
          kindLabel={selected ? kindLabel(selected) : "—"}
          playingId={playingId}
          clueFound={clueFound}
          verificationDone={verificationDone}
          reportSeen={reportSeen}
          onOpen={onOpen}
          onOpenClue={onOpenClue}
          onPlay={onPlay}
          onStop={onStop}
          onRecovery={onRecovery}
          onOpenReport={onOpenReport}
        />
      </div>

      <div className="statusbar">
        <div className="seg">
          <span className="activity" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          DRIVE A: <b>READY</b>
        </div>
        <div className="seg hide-sm">
          SELECTED: <b>{selected ? selected.name : "—"}</b>
        </div>
        <div className="seg">
          DSK <b>94%</b>
        </div>
        <div className="seg hide-sm">
          CLUE:{" "}
          <b style={{ color: clueFound ? "var(--green)" : "var(--red)" }}>
            {clueFound ? "LOGGED" : "NOT FOUND"}
          </b>
        </div>
        <div className="seg">
          FILES <b>{FOUND_COUNT}</b> / MISSING <span className="warn">{MISSING_COUNT}</span>
        </div>
      </div>
    </div>
  );
}
