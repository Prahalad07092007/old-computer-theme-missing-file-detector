import { useCallback, useEffect, useRef, useState } from "react";
import BootScreen from "./components/BootScreen";
import ScanScreen from "./components/ScanScreen";
import FileExplorer from "./components/FileExplorer";
import DocumentViewer from "./components/DocumentViewer";
import MissingFile from "./components/MissingFile";
import AudioPlayer from "./components/AudioPlayer";
import RecoveryPanel, { type RecoveryStatus } from "./components/RecoveryPanel";
import ReportView from "./components/ReportView";
import HelpPanel from "./components/HelpPanel";
import SettingsPanel, { type DisplaySettings } from "./components/SettingsPanel";
import NavGuide from "./components/NavGuide";
import { PowerIcon, SettingsIcon, VolumeIcon } from "./components/Icons";
import { MUSIC_PATH, TRACK_MOTIFS, findEntry, getEntries, type FileEntry } from "./data/filesystem";
import { RECOVERY_CHECKS } from "./data/recovery";
import { audio, type AudioCategory, type AudioSettings } from "./lib/audio";

type Stage = "boot" | "scan" | "desktop";

type Overlay =
  | { kind: "doc" | "audio" | "missing"; entry: FileEntry; path: string[] }
  | { kind: "recovery" }
  | { kind: "report" }
  | { kind: "help" }
  | { kind: "settings" };

const folderLabel = (path: string[]): string => `A:\\${path.length ? `${path.join("\\")}\\` : ""}`;

const DISPLAY_KEY = "disk404-display-v1";

const DEFAULT_DISPLAY: DisplaySettings = { scanlines: true, flicker: true, sweep: true };

function loadDisplay(): DisplaySettings {
  try {
    const raw = window.localStorage.getItem(DISPLAY_KEY);
    if (!raw) return { ...DEFAULT_DISPLAY };
    const parsed = JSON.parse(raw) as Partial<DisplaySettings>;
    return {
      scanlines: parsed.scanlines ?? DEFAULT_DISPLAY.scanlines,
      flicker: parsed.flicker ?? DEFAULT_DISPLAY.flicker,
      sweep: parsed.sweep ?? DEFAULT_DISPLAY.sweep,
    };
  } catch {
    return { ...DEFAULT_DISPLAY };
  }
}

const OBJECTIVES = [
  "LOCATE THE MISSING FILE",
  "FIND ITS ORIGINAL IDENTITY",
  "VERIFY THE SURVIVING ARCHIVE",
  "GENERATE THE RECOVERY REPORT",
];

export default function App() {
  const [stage, setStage] = useState<Stage>("boot");
  const [powered, setPowered] = useState(false);
  const [scanReady, setScanReady] = useState(false);
  const [path, setPath] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState("archive");
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [clueFound, setClueFound] = useState(false);
  const [missingViewed, setMissingViewed] = useState(false);
  const [recoveryStatus, setRecoveryStatus] = useState<RecoveryStatus>("idle");
  const [revealed, setRevealed] = useState(0);
  const [reportSeen, setReportSeen] = useState(false);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => audio.getSettings());
  const [display, setDisplay] = useState<DisplaySettings>(loadDisplay);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const motifTimer = useRef<number | undefined>(undefined);

  const entries = getEntries(path);
  const selected = entries.find((entry) => entry.id === selectedId) ?? entries[0];
  const verificationDone = recoveryStatus === "done";
  const muted = audioSettings.muted;

  /* Investigation objectives, derived from real progress. */
  const objectivesDone =
    (missingViewed ? 1 : 0) + (clueFound ? 1 : 0) + (verificationDone ? 1 : 0) + (reportSeen ? 1 : 0);
  const objectiveComplete = objectivesDone >= OBJECTIVES.length;
  const objective = {
    index: Math.min(objectivesDone + 1, OBJECTIVES.length),
    total: OBJECTIVES.length,
    label: objectiveComplete ? "ARCHIVE INVESTIGATION COMPLETE" : OBJECTIVES[objectivesDone],
    done: objectivesDone,
    complete: objectiveComplete,
  };

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    return () => {
      audio.stop();
      if (motifTimer.current) window.clearTimeout(motifTimer.current);
    };
  }, []);

  useEffect(() => {
    if (recoveryStatus !== "running") return;
    setRevealed(0);
    let index = 0;
    let finish: number | undefined;
    const timer = window.setInterval(() => {
      index += 1;
      setRevealed(index);
      audio.scanTick();
      if (index >= RECOVERY_CHECKS.length) {
        window.clearInterval(timer);
        finish = window.setTimeout(() => {
          setRecoveryStatus("done");
          audio.success();
          setToast({ id: Date.now(), message: "VERIFICATION COMPLETE — REPORT READY" });
        }, 520);
      }
    }, 470);
    return () => {
      window.clearInterval(timer);
      if (finish) window.clearTimeout(finish);
    };
  }, [recoveryStatus]);

  const navigate = useCallback((next: string[], selectId?: string) => {
    audio.stop();
    setPlayingId(null);
    setPath(next);
    const nextEntries = getEntries(next);
    setSelectedId(selectId ?? nextEntries[0]?.id ?? "");
    setOverlay(null);
  }, []);

  const goHome = useCallback(() => {
    navigate([]);
    audio.back();
  }, [navigate]);

  const goParent = useCallback(() => {
    if (path.length === 0) return;
    navigate(path.slice(0, -1), path[path.length - 1].toLowerCase());
    audio.back();
  }, [navigate, path]);

  const markClue = useCallback(() => {
    if (clueFound) return;
    setClueFound(true);
    setToast({ id: Date.now(), message: "CLUE LOGGED — THE LAST GOODBYE" });
    audio.open();
  }, [clueFound]);

  const openEntry = useCallback(
    (entry: FileEntry) => {
      if (entry.kind === "folder") {
        navigate([...path, entry.name]);
        return;
      }
      if (entry.status === "missing") {
        setMissingViewed(true);
        setOverlay({ kind: "missing", entry, path });
        audio.error();
        return;
      }
      if (entry.docType === "liner") {
        markClue();
        setOverlay({ kind: "doc", entry, path });
        return;
      }
      if (entry.kind === "audio") {
        setOverlay({ kind: "audio", entry, path });
        audio.open();
        return;
      }
      setOverlay({ kind: "doc", entry, path });
      audio.open();
    },
    [markClue, navigate, path],
  );

  const openSelected = useCallback(() => {
    if (selected) openEntry(selected);
  }, [openEntry, selected]);

  const stopMotif = useCallback(() => {
    audio.stop();
    if (motifTimer.current) window.clearTimeout(motifTimer.current);
    setPlayingId(null);
  }, []);

  const playMotif = useCallback(
    (entry: FileEntry) => {
      if (entry.status === "missing") {
        audio.error();
        notify("DATA UNAVAILABLE — SIMULATION CANNOT PLAY THIS FILE");
        return;
      }
      audio.motif(entry.id, TRACK_MOTIFS[entry.id] ?? []);
      setPlayingId(entry.id);
      if (motifTimer.current) window.clearTimeout(motifTimer.current);
      motifTimer.current = window.setTimeout(() => setPlayingId(null), 2800);
      notify(`SIMULATED PREVIEW — ${entry.title ?? entry.name}`);
    },
    [notify],
  );

  const closeOverlay = useCallback(() => {
    setOverlay(null);
    stopMotif();
    window.setTimeout(() => {
      document.getElementById("file-listbox")?.focus({ preventScroll: true });
    }, 0);
  }, [stopMotif]);

  const openLiner = useCallback(() => {
    const liner = findEntry(MUSIC_PATH, "liner");
    navigate(MUSIC_PATH, "liner");
    if (liner) {
      setOverlay({ kind: "doc", entry: liner, path: MUSIC_PATH });
      if (!clueFound) markClue();
    }
    audio.open();
  }, [clueFound, markClue, navigate]);

  const openRecovery = useCallback(() => {
    setOverlay({ kind: "recovery" });
    audio.open();
  }, []);

  const startRecovery = useCallback(() => {
    if (!clueFound) {
      setOverlay({ kind: "recovery" });
      return;
    }
    setRevealed(0);
    setRecoveryStatus("running");
    setOverlay({ kind: "recovery" });
    audio.open();
  }, [clueFound]);

  const openReport = useCallback(() => {
    if (!verificationDone) {
      setOverlay({ kind: "recovery" });
      return;
    }
    setOverlay({ kind: "report" });
    if (!reportSeen) {
      setReportSeen(true);
      audio.report();
    } else {
      audio.open();
    }
  }, [reportSeen, verificationDone]);

  const openHelp = useCallback(() => {
    setOverlay({ kind: "help" });
    audio.open();
  }, []);

  const openSettings = useCallback(() => {
    setOverlay({ kind: "settings" });
    audio.open();
  }, []);

  const powerOn = useCallback(() => {
    setPowered(true);
    audio.unlock();
    audio.powerOn();
    audio.startHum();
  }, []);

  const beginScan = useCallback(() => {
    setStage("scan");
    setPowered(true);
    setScanReady(false);
    setOverlay(null);
    audio.floppy();
    audio.seek();
  }, []);

  const scanFinished = useCallback(() => setScanReady(true), []);

  const enterDesktop = useCallback(() => {
    setStage("desktop");
    setPath([]);
    setSelectedId("archive");
    setOverlay(null);
    audio.success();
    window.setTimeout(() => {
      document.getElementById("file-listbox")?.focus({ preventScroll: true });
    }, 180);
  }, []);

  const restart = useCallback(() => {
    audio.stop();
    setStage("boot");
    setPowered(false);
    setScanReady(false);
    setPath([]);
    setSelectedId("archive");
    setOverlay(null);
    setClueFound(false);
    setRecoveryStatus("idle");
    setRevealed(0);
    setReportSeen(false);
    setPlayingId(null);
    setToast(null);
  }, []);

  const toggleMute = useCallback(() => {
    const next = !audioSettings.muted;
    audio.setMuted(next);
    setAudioSettings(audio.getSettings());
    if (!next) {
      audio.click();
    } else {
      setPlayingId(null);
    }
  }, [audioSettings.muted]);

  const handleMaster = useCallback((value: number) => {
    audio.setMaster(value);
    setAudioSettings(audio.getSettings());
  }, []);

  const handleCategory = useCallback((category: AudioCategory, value: number) => {
    audio.setCategory(category, value);
    setAudioSettings(audio.getSettings());
  }, []);

  const handleMute = useCallback((value: boolean) => {
    audio.setMuted(value);
    setAudioSettings(audio.getSettings());
    if (!value) audio.click();
  }, []);

  const handleResetAudio = useCallback(() => {
    audio.resetSettings();
    setAudioSettings(audio.getSettings());
    audio.click();
  }, []);

  const handleDisplay = useCallback((patch: Partial<DisplaySettings>) => {
    setDisplay((current) => {
      const next = { ...current, ...patch };
      try {
        window.localStorage.setItem(DISPLAY_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }, []);

  const moveSelection = useCallback(
    (delta: number) => {
      if (!entries.length) return;
      const current = entries.findIndex((entry) => entry.id === selectedId);
      const next = (current + delta + entries.length) % entries.length;
      setSelectedId(entries[next].id);
      audio.move();
    },
    [entries, selectedId],
  );

  /* ------------------------------------------------------------------
     Global keyboard controls. Enter on real buttons keeps native
     behaviour; typing fields (if ever added) are never hijacked.
     ------------------------------------------------------------------ */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key;
      const lower = key.toLowerCase();
      const nativeActivation =
        (key === "Enter" || key === " ") && target?.closest("button, a, [role='button']");

      if (nativeActivation) return;

      if (overlay) {
        if (key === "Escape") {
          event.preventDefault();
          closeOverlay();
          return;
        }
        if (lower === "h") {
          event.preventDefault();
          closeOverlay();
          goHome();
          return;
        }
        if (lower === "r") {
          event.preventDefault();
          openRecovery();
          return;
        }
        return;
      }

      if (stage === "boot") {
        if (key === "Enter") {
          event.preventDefault();
          if (!powered) powerOn();
          else beginScan();
        }
        return;
      }

      if (stage === "scan") {
        if (key === "Enter" && scanReady) {
          event.preventDefault();
          enterDesktop();
        }
        return;
      }

      switch (key) {
        case "ArrowDown":
          event.preventDefault();
          moveSelection(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          moveSelection(-1);
          break;
        case "ArrowRight":
          event.preventDefault();
          openSelected();
          break;
        case "ArrowLeft":
          event.preventDefault();
          if (path.length > 0) goParent();
          break;
        case "Enter":
          event.preventDefault();
          openSelected();
          break;
        case "Backspace":
          event.preventDefault();
          if (path.length > 0) goParent();
          break;
        case "Escape":
          event.preventDefault();
          closeOverlay();
          break;
        default:
          if (lower === "h") {
            event.preventDefault();
            goHome();
          } else if (lower === "r") {
            event.preventDefault();
            openRecovery();
          } else if (lower === "s") {
            event.preventDefault();
            openSettings();
          } else if (key === "?" || lower === "?") {
            event.preventDefault();
            openHelp();
          }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    beginScan,
    closeOverlay,
    enterDesktop,
    goHome,
    goParent,
    moveSelection,
    openHelp,
    openRecovery,
    openSelected,
    openSettings,
    overlay,
    path,
    powered,
    powerOn,
    scanReady,
    stage,
  ]);

  /* -------------------------------- render -------------------------------- */
  return (
    <div className="app-room">
      <header className="site-head">
        <div className="site-id">
          <span className="site-mark" aria-hidden>
            4C
          </span>
          <div>
            <p className="site-kicker">File 04-C · Interactive recovery simulation</p>
            <h1 className="site-title">
              INSERT DISK 404 <span className="slash">/</span> A RECOVERED ARCHIVE
            </h1>
          </div>
        </div>
        <div className="site-meta">
          <span className="sim-pill">Simulation</span>
          <button
            className="sound-btn"
            onClick={toggleMute}
            aria-pressed={!muted}
            aria-label={muted ? "Unmute simulated sound" : "Mute simulated sound"}
          >
            <VolumeIcon muted={muted} />
            <span>{muted ? "Muted" : "Sound on"}</span>
          </button>
          <button
            className="sound-btn"
            onClick={openSettings}
            aria-label="Open sound and display settings"
          >
            <SettingsIcon />
            <span>Settings</span>
          </button>
        </div>
      </header>

      <main className="stage-area">
        <figure className="monitor">
          <div className="prop-floppy" aria-hidden>
            <div className="shutter" />
            <div className="label">
              <b>ARCHIVE / VOL.01</b>
              A:\MUSIC — DO NOT ERASE
              <span>PHOSPHOR MEDIA · 1997 · 1.44MB</span>
            </div>
          </div>
          <div className="prop-note" aria-hidden>
            <p className="note-head">Sticky note</p>
            <p>
              PS. The archive is not complete. Please don't format the disk. — M.
            </p>
            <p className="note-sign">M.</p>
          </div>

          <div className="bezel">
            <div className="bezel-top">
              <div className="bezel-brand">
                <b>PHOSPHOR</b> 4400 <i /> <span>CRT-14</span>
              </div>
              <div className="vents" aria-hidden />
              <div className="bezel-leds">
                <span className={`led ${powered ? "is-amber is-live" : ""}`} aria-hidden />
                <span>PWR</span>
                <span className={`led ${playingId ? "is-green" : ""}`} aria-hidden />
                <span>DSK</span>
                <span>A: 1.44MB</span>
              </div>
            </div>

            <div className="screen-well">
              <div
                className={`crt ${powered || stage !== "boot" ? "is-on" : ""}${
                  display.scanlines ? "" : " fx-no-scan"
                }${display.flicker ? "" : " fx-no-flicker"}${display.sweep ? "" : " fx-no-sweep"}`}
                role="region"
                aria-label="Simulated computer screen"
              >
                <div className="crt-inner">
                  {stage === "boot" && <BootScreen powered={powered} onPower={powerOn} onStart={beginScan} />}
                  {stage === "scan" && <ScanScreen onContinue={enterDesktop} onReady={scanFinished} />}
                  {stage === "desktop" && (
                    <FileExplorer
                      path={path}
                      entries={entries}
                      selected={selected}
                      clueFound={clueFound}
                      verificationDone={verificationDone}
                      reportSeen={reportSeen}
                      playingId={playingId}
                      objective={objective}
                      onSelect={setSelectedId}
                      onOpen={openEntry}
                      onNavigate={navigate}
                      onBack={goParent}
                      onHome={goHome}
                      onRecovery={openRecovery}
                      onHelp={openHelp}
                      onSettings={openSettings}
                      onOpenClue={openLiner}
                      onPlay={playMotif}
                      onStop={stopMotif}
                      onOpenReport={openReport}
                    />
                  )}

                  {overlay?.kind === "doc" && (
                    <DocumentViewer
                      entry={overlay.entry}
                      pathLabel={folderLabel(overlay.path)}
                      clueFound={clueFound}
                      verificationDone={verificationDone}
                      onClose={closeOverlay}
                      onOpenLiner={openLiner}
                      onRecovery={startRecovery}
                      onOpenReport={openReport}
                    />
                  )}

                  {overlay?.kind === "missing" && (
                    <MissingFile
                      entry={overlay.entry}
                      pathLabel={folderLabel(overlay.path)}
                      clueFound={clueFound}
                      verificationDone={verificationDone}
                      onClose={closeOverlay}
                      onOpenLiner={openLiner}
                      onRecovery={startRecovery}
                      onOpenReport={openReport}
                    />
                  )}

                  {overlay?.kind === "audio" && (
                    <AudioPlayer
                      entry={overlay.entry}
                      pathLabel={folderLabel(overlay.path)}
                      playingId={playingId}
                      onClose={closeOverlay}
                      onPlay={playMotif}
                      onStop={stopMotif}
                      onOpenLiner={openLiner}
                    />
                  )}

                  {overlay?.kind === "recovery" && (
                    <RecoveryPanel
                      clueFound={clueFound}
                      status={recoveryStatus}
                      revealed={revealed}
                      verificationDone={verificationDone}
                      onClose={closeOverlay}
                      onStart={startRecovery}
                      onOpenLiner={openLiner}
                      onOpenReport={openReport}
                    />
                  )}

                  {overlay?.kind === "report" && verificationDone && (
                    <ReportView
                      onClose={closeOverlay}
                      onHome={() => {
                        closeOverlay();
                        navigate([]);
                      }}
                      onExplore={() => {
                        navigate(MUSIC_PATH);
                        notify("ARCHIVE RESTORED — BROWSE SURVIVING FILES");
                      }}
                      onOpenLiner={openLiner}
                      generatedAt="03:14:07"
                    />
                  )}

                  {overlay?.kind === "help" && (
                    <HelpPanel
                      onClose={closeOverlay}
                      onRestart={restart}
                      progress={{
                        missingViewed,
                        clueFound,
                        verificationDone,
                        reportSeen,
                      }}
                    />
                  )}

                  {overlay?.kind === "settings" && (
                    <SettingsPanel
                      audio={audioSettings}
                      display={display}
                      onClose={closeOverlay}
                      onMaster={handleMaster}
                      onCategory={handleCategory}
                      onMute={handleMute}
                      onTest={() => audio.test()}
                      onDisplay={handleDisplay}
                      onReset={handleResetAudio}
                    />
                  )}

                  {toast && (
                    <div className="toast" role="status" aria-live="polite" key={toast.id}>
                      <span className="tick">✓</span>
                      {toast.message}
                    </div>
                  )}
                </div>

                <div className="crt-fx" aria-hidden />
                <div className="crt-vignette" aria-hidden />
                <div className="crt-sweep" aria-hidden />
              </div>
            </div>

            <div className="bezel-foot">
              <div className="drive-bay">
                <span className="drive-label">Drive A:</span>
                <span className="floppy-slot" aria-hidden />
                <button
                  className="eject-btn"
                  aria-label="Eject simulated disk"
                  title="Eject disk (simulated)"
                  onClick={() => {
                    audio.error();
                    notify("WRITE-PROTECTED — SIMULATED DISK CANNOT BE EJECTED");
                  }}
                />
              </div>
              <div className="bezel-print">
                <b>INSERT DISK 404</b>
                <br />
                FICTIONAL ARCHIVE UNIT · 1997
              </div>
              <div className="power-cluster">
                <span className="power-label">{powered ? "Power" : "Off"}</span>
                <button
                  className={`power-btn ${powered ? "is-on" : ""}`}
                  aria-label={powered ? "Power cycle the computer" : "Power on the computer"}
                  aria-pressed={powered}
                  title={powered ? "Power cycle" : "Power on"}
                  onClick={() => {
                    if (!powered) powerOn();
                    else restart();
                  }}
                >
                  <PowerIcon />
                </button>
              </div>
            </div>
          </div>

          <div className="monitor-neck" />
          <div className="monitor-base" />
        </figure>
      </main>

      <NavGuide stage={stage} />

      <footer className="legal-foot">
        <p className="lf-left">
          <b>Fictional system.</b> INSERT DISK 404 never accesses your computer, scans physical
          disks or recovers real deleted files. The missing audio remains unavailable; only the
          archived title is preserved. All recovery results are simulated.
        </p>
        <div className="lf-right">
          <span>FILE 04-C · DRIVE A:\ARCHIVE</span>
          <button className="text-link" onClick={openSettings}>
            Settings
          </button>
          <button className="text-link" onClick={openHelp}>
            Controls
          </button>
          <button className="text-link" onClick={restart}>
            Restart
          </button>
        </div>
      </footer>
    </div>
  );
}
