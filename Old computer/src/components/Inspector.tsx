import { useMemo } from "react";
import type { FileEntry } from "../data/filesystem";
import { MISSING_TRACK_TITLE } from "../data/filesystem";
import { ArrowRightIcon, PlayIcon, RestartIcon, StopIcon, WarningIcon } from "./Icons";

interface InspectorProps {
  entries: FileEntry[];
  selected: FileEntry | undefined;
  index: number;
  kindLabel: string;
  playingId: string | null;
  clueFound: boolean;
  verificationDone: boolean;
  reportSeen: boolean;
  onOpen: (entry: FileEntry) => void;
  onOpenClue: () => void;
  onPlay: (entry: FileEntry) => void;
  onStop: () => void;
  onRecovery: () => void;
  onOpenReport: () => void;
}

function Waveform({ entry, live }: { entry: FileEntry; live: boolean }) {
  const bars = useMemo(() => {
    const seed = (entry.trackNo ?? 1) * 1.37 + 0.6;
    return Array.from({ length: 34 }, (_, index) => {
      const value = Math.abs(Math.sin(index * seed + index * 0.34)) * 0.72 + 0.18;
      const envelope = Math.sin((index / 33) * Math.PI) * 0.32 + 0.68;
      return Math.round(Math.min(1, value * envelope) * 100);
    });
  }, [entry.trackNo]);

  return (
    <div className="waveform" aria-hidden>
      {bars.map((height, index) => (
        <span
          key={index}
          className={`wave-bar${live ? " is-live" : ""}`}
          style={{ height: `${height}%`, animationDelay: live ? `${index * 18}ms` : undefined }}
        />
      ))}
    </div>
  );
}

export default function Inspector({
  entries,
  selected,
  index,
  kindLabel,
  playingId,
  clueFound,
  verificationDone,
  reportSeen,
  onOpen,
  onOpenClue,
  onPlay,
  onStop,
  onRecovery,
  onOpenReport,
}: InspectorProps) {
  const missing = selected?.status === "missing";
  const isAudio = selected?.kind === "audio";
  const isFolder = selected?.kind === "folder";
  const isDoc = selected && ["text", "note", "data", "system"].includes(selected.kind);
  const live = Boolean(selected && playingId === selected.id);

  const children = useMemo(() => {
    if (!selected || !isFolder) return [];
    return selected.id === "archive"
      ? ["MUSIC", "DOCUMENTS", "GAMES", "SYSTEM"]
      : selected.id === "music"
        ? ["TRACK01.WAV", "TRACK02.WAV", "TRACK03.WAV", "TRACK04.WAV", "TRACK05.WAV", "LINER.NOT"]
        : selected.id === "documents"
          ? ["DIARY.TXT", "LETTER.TXT"]
          : selected.id === "games"
            ? ["SAVEGAME.DAT"]
            : selected.id === "system"
              ? ["CONFIG.SYS"]
              : [];
  }, [selected, isFolder]);

  const mainLabel = missing
    ? "Inspect error"
    : isFolder
      ? "Open folder"
      : isAudio
        ? "Open player"
        : "Open document";

  return (
    <aside className="panel inspector" aria-label="Selected entry information">
      <div className="inspector-head">
        <span>Entry inspector</span>
        <span>
          {selected ? `${String(index + 1).padStart(2, "0")} / ${String(entries.length).padStart(2, "0")}` : "—"}
        </span>
      </div>

      {!selected ? (
        <div className="empty-state">
          <p className="es-title">NO SELECTION</p>
          <p>Choose a file or folder to inspect its metadata.</p>
        </div>
      ) : (
        <>
          <div>
            <h3 className={`inspector-name${missing ? " is-missing" : ""}`}>
              {isFolder ? `${selected.name}/` : selected.name}
            </h3>
            <div className="inspector-tags" style={{ marginTop: 7 }}>
              <span className="chip chip-plain">{kindLabel}</span>
              {missing ? (
                <span className="chip chip-bad">Data unavailable</span>
              ) : (
                <span className="chip chip-ok">Readable</span>
              )}
            </div>
          </div>

          {isAudio && !missing && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Waveform entry={selected} live={live} />
              <div className="audio-actions">
                <button
                  className={`btn btn-mini ${live ? "btn-ghost" : "btn-green"}`}
                  onClick={() => (live ? onStop() : onPlay(selected))}
                  aria-label={live ? "Stop simulated preview" : "Play simulated preview"}
                >
                  {live ? <StopIcon /> : <PlayIcon />}
                  {live ? "Stop" : "Simulate play"}
                </button>
                <span>Sim. preview · not original audio</span>
              </div>
            </div>
          )}

          {missing && (
            <div className="error-card" role="note">
              <div className="ec-head">
                <span>Error 404 · file not found</span>
                <WarningIcon width={13} height={13} />
              </div>
              <p>
                Directory entry allocated, 0 readable data blocks. The audio is not available and
                cannot be played.
                {clueFound && (
                  <>
                    {" "}
                    Identity preserved as <b>{MISSING_TRACK_TITLE}</b>.
                  </>
                )}
              </p>
              <button className="clue-link" onClick={onOpenClue}>
                <span>Possible clue: LINER.NOT</span>
                <ArrowRightIcon width={11} height={11} />
              </button>
            </div>
          )}

          <dl className="prop-list">
            <div className="prop">
              <dt>Type</dt>
              <dd>{kindLabel}</dd>
            </div>
            {selected.kind === "audio" && (
              <div className="prop">
                <dt>Title</dt>
                <dd>{missing ? (clueFound ? MISSING_TRACK_TITLE : "UNKNOWN") : selected.title}</dd>
              </div>
            )}
            {selected.kind === "audio" && (
              <div className="prop">
                <dt>Duration</dt>
                <dd>{missing ? "UNAVAILABLE" : selected.duration}</dd>
              </div>
            )}
            <div className="prop">
              <dt>Size</dt>
              <dd>{selected.size}</dd>
            </div>
            {selected.sample && !missing && (
              <div className="prop">
                <dt>Format</dt>
                <dd>{selected.sample}</dd>
              </div>
            )}
            <div className="prop">
              <dt>Created</dt>
              <dd>{selected.created}</dd>
            </div>
            <div className="prop">
              <dt>Modified</dt>
              <dd>{selected.modified}</dd>
            </div>
            {missing && (
              <div className="prop">
                <dt>Data status</dt>
                <dd style={{ color: "var(--red)" }}>UNAVAILABLE</dd>
              </div>
            )}
            {selected.kind === "folder" && (
              <div className="prop">
                <dt>Contents</dt>
                <dd>{selected.count}</dd>
              </div>
            )}
          </dl>

          <p className="inspector-desc">{selected.description}</p>

          {isDoc && selected.content && (
            <div className="inspector-snippet" aria-label="Document preview">
              {selected.content.split("\n").slice(0, 5).join("\n")}
            </div>
          )}

          {isFolder && children.length > 0 && (
            <div className="inspector-snippet" style={{ maxHeight: 94 }} aria-label="Folder contents preview">
              {children.map((child) => `· ${child}`).join("\n")}
              {"\n"}…
            </div>
          )}

          <div className="inspector-actions">
            {isAudio && !missing && (
              <button className="btn btn-mini" onClick={() => onPlay(selected)}>
                {live ? "Restart preview" : "Play simulation"}
                <PlayIcon />
              </button>
            )}
            <button className="btn btn-primary btn-mini" onClick={() => onOpen(selected)}>
              {mainLabel}
              <ArrowRightIcon />
            </button>
            {missing && (
              <button className="btn btn-mini btn-ghost" onClick={onOpenClue}>
                Inspect clue <ArrowRightIcon />
              </button>
            )}
            {!missing && clueFound && !verificationDone && (
              <button className="btn btn-mini btn-green" onClick={onRecovery}>
                <RestartIcon /> Recovery check
              </button>
            )}
            {verificationDone && (
              <button className="btn btn-mini btn-green" onClick={reportSeen ? onOpenReport : onRecovery}>
                <RestartIcon /> {reportSeen ? "View report" : "Recovery report"}
              </button>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
