import type { AudioCategory, AudioSettings } from "../lib/audio";
import { PlayIcon, RestartIcon, VolumeIcon } from "./Icons";
import Window from "./Window";

export interface DisplaySettings {
  scanlines: boolean;
  flicker: boolean;
  sweep: boolean;
}

interface SettingsPanelProps {
  audio: AudioSettings;
  display: DisplaySettings;
  onClose: () => void;
  onMaster: (value: number) => void;
  onCategory: (category: AudioCategory, value: number) => void;
  onMute: (muted: boolean) => void;
  onTest: () => void;
  onDisplay: (patch: Partial<DisplaySettings>) => void;
  onReset: () => void;
}

const CATEGORY_ROWS: { category: AudioCategory; label: string; hint: string }[] = [
  { category: "system", label: "System sounds", hint: "Open, back, success, power" },
  { category: "keyboard", label: "Keyboard sounds", hint: "Selection ticks" },
  { category: "disk", label: "Disk-drive sounds", hint: "Seek, scan, floppy" },
  { category: "error", label: "Error & warning", hint: "Error buzz, warning beeps" },
  { category: "ambient", label: "Ambient hum", hint: "CRT hum while powered" },
  { category: "music", label: "Music previews", hint: "Simulated track playback" },
];

function SliderRow({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const percent = Math.round(value * 100);
  return (
    <div className="vol-row">
      <div className="vol-label">
        <label htmlFor={id}>{label}</label>
        <span className="vol-hint">{hint}</span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={percent}
        onChange={(event) => onChange(Number(event.target.value) / 100)}
        aria-valuetext={`${percent} percent`}
      />
      <span className="vol-val" aria-hidden>
        {percent}%
      </span>
    </div>
  );
}

function ToggleButton({
  label,
  on,
  onClick,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`toggle-btn${on ? " is-on" : ""}`}
      onClick={onClick}
      aria-pressed={on}
    >
      <span className="tb-state" aria-hidden>
        {on ? "ON" : "OFF"}
      </span>
      {label}
    </button>
  );
}

export default function SettingsPanel({
  audio,
  display,
  onClose,
  onMaster,
  onCategory,
  onMute,
  onTest,
  onDisplay,
  onReset,
}: SettingsPanelProps) {
  return (
    <Window
      title="SYSTEM SETTINGS — SOUND & DISPLAY"
      path="SETUP.EXE"
      onClose={onClose}
      size="wide"
      footer={
        <>
          <button className="btn btn-mini btn-ghost" onClick={onClose}>
            Close settings
          </button>
          <span className="spacer" />
          <span className="foot-note">Settings are saved automatically on this machine.</span>
          <button className="btn btn-mini btn-ghost" onClick={onReset}>
            <RestartIcon /> Reset defaults
          </button>
        </>
      }
    >
      <div className="doc-head">
        <h3 className="doc-title">SOUND & DISPLAY</h3>
        <div className="doc-meta">
          <span>SETUP.EXE</span>
          <span>PHOSPHOR 4400</span>
          <span className="green">SAVED AUTOMATICALLY</span>
        </div>
      </div>

      <div className="settings-grid">
        <section aria-label="Sound settings">
          <p className="panel-label" style={{ marginBottom: 8 }}>
            Sound
          </p>

          <div className="vol-row is-master">
            <div className="vol-label">
              <label htmlFor="vol-master">Master volume</label>
              <span className="vol-hint">Overall output level</span>
            </div>
            <input
              id="vol-master"
              type="range"
              min={0}
              max={100}
              value={Math.round(audio.master * 100)}
              onChange={(event) => onMaster(Number(event.target.value) / 100)}
              aria-valuetext={`${Math.round(audio.master * 100)} percent`}
            />
            <span className="vol-val" aria-hidden>
              {Math.round(audio.master * 100)}%
            </span>
          </div>

          <div className="settings-actions">
            <button
              type="button"
              className={`btn btn-mini ${audio.muted ? "btn-danger" : "btn-green"}`}
              onClick={() => onMute(!audio.muted)}
              aria-pressed={audio.muted}
            >
              <VolumeIcon muted={audio.muted} />
              {audio.muted ? "Muted — click to unmute" : "Mute sound"}
            </button>
            <button type="button" className="btn btn-mini btn-primary" onClick={onTest}>
              <PlayIcon /> Test sound
            </button>
          </div>

          <div className="vol-list">
            {CATEGORY_ROWS.map((row) => (
              <SliderRow
                key={row.category}
                id={`vol-${row.category}`}
                label={row.label}
                hint={row.hint}
                value={audio.categories[row.category]}
                onChange={(value) => onCategory(row.category, value)}
              />
            ))}
          </div>

          <p className="settings-note">
            A limiter protects the output, so raising the master volume stays clean — never
            clipped or distorted. The test button plays one sound from each category.
          </p>
        </section>

        <section aria-label="Display settings">
          <p className="panel-label" style={{ marginBottom: 8 }}>
            Display
          </p>
          <div className="toggle-list">
            <ToggleButton
              label="CRT scanlines"
              on={display.scanlines}
              onClick={() => onDisplay({ scanlines: !display.scanlines })}
            />
            <ToggleButton
              label="Screen flicker"
              on={display.flicker}
              onClick={() => onDisplay({ flicker: !display.flicker })}
            />
            <ToggleButton
              label="Phosphor sweep"
              on={display.sweep}
              onClick={() => onDisplay({ sweep: !display.sweep })}
            />
          </div>

          <p className="settings-note">
            Display effects are cosmetic. Turning them off improves readability on bright
            screens and can reduce motion. Reduced-motion system preferences always take
            priority.
          </p>

          <div className="disclaimer-box" style={{ marginTop: 14 }}>
            <b>SIMULATION NOTICE</b>
            <br />
            All sounds are synthesized by your browser. No audio files are loaded, and no
            real disk or personal file is accessed.
          </div>
        </section>
      </div>
    </Window>
  );
}
