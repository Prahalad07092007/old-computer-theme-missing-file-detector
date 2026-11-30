export type CheckTone = "ok" | "warn" | "bad";

export interface RecoveryCheck {
  id: string;
  label: string;
  ok: string;
  /** Result colour: ok = verified, warn = anomaly detected, bad = unrecoverable. */
  tone: CheckTone;
  /** Locked-state result before the clue is known. */
  locked: string;
}

export const RECOVERY_CHECKS: RecoveryCheck[] = [
  { id: "directory", label: "DIRECTORY STRUCTURE", ok: "OK", tone: "ok", locked: "OK" },
  { id: "files", label: "AVAILABLE FILES", ok: "OK", tone: "ok", locked: "OK" },
  { id: "missing", label: "MISSING FILE", ok: "DETECTED", tone: "warn", locked: "DETECTED" },
  { id: "track", label: "TRACK INFORMATION", ok: "IDENTIFIED", tone: "ok", locked: "NOT IDENTIFIED" },
  { id: "manifest", label: "MANIFEST CROSS-REFERENCE", ok: "THE LAST GOODBYE", tone: "ok", locked: "PENDING" },
  { id: "audio", label: "AUDIO DATA RECOVERY", ok: "NOT POSSIBLE", tone: "bad", locked: "NOT ATTEMPTED" },
];

export const RECOVERY_REPORT_LINES = [
  { label: "ARCHIVE", value: "MUSIC · VOL.01" },
  { label: "TOTAL FILES CHECKED", value: "06" },
  { label: "AVAILABLE FILES", value: "05" },
  { label: "MISSING FILES", value: "01", tone: "red" },
  { label: "MISSING FILE", value: "TRACK05.WAV", tone: "red" },
  { label: "ORIGINAL TITLE", value: "THE LAST GOODBYE", isTitle: true },
  { label: "DIRECTORY STATUS", value: "ACCESSIBLE", tone: "green" },
  { label: "FILE STATUS", value: "NOT RECOVERED", tone: "red" },
] as const;
