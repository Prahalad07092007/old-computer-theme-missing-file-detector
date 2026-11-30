/**
 * filesystem.ts
 * The complete, predefined simulation of DRIVE A:.
 * No operating-system, disk or network access is performed anywhere in this app.
 */

export type EntryKind = "folder" | "audio" | "text" | "note" | "data" | "system" | "empty";
export type EntryStatus = "ok" | "missing" | "empty";

export interface FileEntry {
  id: string;
  name: string;
  kind: EntryKind;
  status: EntryStatus;
  size: string;
  modified: string;
  created: string;
  description: string;
  /** Audio only */
  trackNo?: number;
  title?: string;
  duration?: string;
  sample?: string;
  /** Documents only */
  docType?: "liner" | "diary" | "letter" | "config" | "savegame";
  content?: string;
  /** Folder only */
  count?: string;
}

export type Directory = Record<string, FileEntry[]>;

const MOD = "11.14.1997 03:02";
const OLD = "09.02.1997 18:40";

export const DIRECTORY: Directory = {
  "": [
    {
      id: "archive",
      name: "ARCHIVE",
      kind: "folder",
      status: "ok",
      size: "10 FILES",
      modified: MOD,
      created: "09.02.1997",
      count: "4 FOLDERS / 10 FILES",
      description: "The personal archive. Four working folders and one unfinished music volume.",
    },
    {
      id: "recycle",
      name: "RECYCLE.BIN",
      kind: "folder",
      status: "ok",
      size: "0 ITEMS",
      modified: "11.17.1997 09:15",
      created: OLD,
      count: "EMPTY",
      description: "Emptied on 11.17.1997. No recoverable objects remain in this directory.",
    },
  ],

  ARCHIVE: [
    {
      id: "music",
      name: "MUSIC",
      kind: "folder",
      status: "ok",
      size: "6 FILES",
      modified: MOD,
      created: OLD,
      count: "6 FILES / 1 ANOMALY",
      description: "Volume 01 of the archive. One allocated entry cannot be read.",
    },
    {
      id: "documents",
      name: "DOCUMENTS",
      kind: "folder",
      status: "ok",
      size: "2 FILES",
      modified: "11.16.1997 22:08",
      created: OLD,
      count: "2 FILES",
      description: "Two surviving text documents. Both were written late at night.",
    },
    {
      id: "games",
      name: "GAMES",
      kind: "folder",
      status: "ok",
      size: "1 FILE",
      modified: MOD,
      created: OLD,
      count: "1 FILE",
      description: "A single save state. It survived the move intact.",
    },
    {
      id: "system",
      name: "SYSTEM",
      kind: "folder",
      status: "ok",
      size: "1 FILE",
      modified: MOD,
      created: "09.02.1997",
      count: "1 FILE",
      description: "Boot configuration for the archive tools. Still functional.",
    },
  ],

  "ARCHIVE/MUSIC": [
    {
      id: "track01",
      name: "TRACK01.WAV",
      kind: "audio",
      status: "ok",
      trackNo: 1,
      title: "MORNING DRIVE",
      duration: "4:12",
      size: "41.2 MB",
      sample: "44.1 kHz / 16-BIT / MONO",
      modified: "11.09.1997 19:22",
      created: "11.09.1997 18:51",
      description: "First take. Window down, tape hiss left deliberately in the mix.",
    },
    {
      id: "track02",
      name: "TRACK02.WAV",
      kind: "audio",
      status: "ok",
      trackNo: 2,
      title: "STATIC DREAMS",
      duration: "3:48",
      size: "37.4 MB",
      sample: "44.1 kHz / 16-BIT / MONO",
      modified: "11.10.1997 01:06",
      created: "11.10.1997 00:34",
      description: "Recorded through a broken radio. The interference was never removed.",
    },
    {
      id: "track03",
      name: "TRACK03.WAV",
      kind: "audio",
      status: "ok",
      trackNo: 3,
      title: "BLUE NEON",
      duration: "5:02",
      size: "49.8 MB",
      sample: "44.1 kHz / 16-BIT / MONO",
      modified: "11.11.1997 23:40",
      created: "11.11.1997 22:58",
      description: "The only song anybody asked to hear twice. One clean pass, no edits.",
    },
    {
      id: "track04",
      name: "TRACK04.WAV",
      kind: "audio",
      status: "ok",
      trackNo: 4,
      title: "LAST TRANSMISSION",
      duration: "4:31",
      size: "44.1 MB",
      sample: "44.1 kHz / 16-BIT / MONO",
      modified: "11.13.1997 02:13",
      created: "11.12.1997 23:47",
      description: "The last completed recording. The file header shows no clipping.",
    },
    {
      id: "track05",
      name: "TRACK05.WAV",
      kind: "audio",
      status: "missing",
      trackNo: 5,
      title: "UNKNOWN",
      duration: "—",
      size: "ALLOCATED",
      modified: "11.14.1997 02:13",
      created: "11.14.1997 01:55",
      description:
        "The directory entry survived, but the data blocks are unreadable. The audio is not available.",
    },
    {
      id: "liner",
      name: "LINER.NOT",
      kind: "note",
      status: "ok",
      size: "1.2 KB",
      modified: "11.14.1997 03:14",
      created: "11.08.1997 20:02",
      docType: "liner",
      description: "Plain-text archive index. It was written after the last session and survived.",
      content: `ARCHIVE LINER NOTES
--------------------------------
TRACK 01: MORNING DRIVE
TRACK 02: STATIC DREAMS
TRACK 03: BLUE NEON
TRACK 04: LAST TRANSMISSION
TRACK 05: THE LAST GOODBYE

WARNING:
TRACK 05 DATA NOT FOUND.
ORIGINAL TITLE PRESERVED.
--------------------------------
END OF FILE`,
    },
  ],

  "ARCHIVE/DOCUMENTS": [
    {
      id: "diary",
      name: "DIARY.TXT",
      kind: "text",
      status: "ok",
      size: "2.8 KB",
      modified: "11.12.1997 23:58",
      created: "11.12.1997 23:41",
      docType: "diary",
      description: "A short working journal. It explains why the fifth track was never mixed again.",
      content: `ARCHIVE DIARY — 11.12.1997

This machine is the only copy now.
Four songs survived the move. The fifth didn't.

TRACK 05. Side B. The one we never mixed again.
I keep opening the liner just to see its name in print.
The title is still there on paper, even though the audio
never made it across.

We recorded it in one take at 2:13 in the morning.
No second chances, no cleaning up the room tone.
Just the drive humming and you saying:
"keep the mistakes. They're the honest part."

If someone finds this computer, don't invent the file.
Read the preserved name. Let it be gone, but not forgotten.

— K.`,
    },
    {
      id: "letter",
      name: "LETTER.TXT",
      kind: "text",
      status: "ok",
      size: "1.9 KB",
      modified: "11.16.1997 22:08",
      created: "11.16.1997 21:52",
      docType: "letter",
      description: "A draft that was never sent. It was addressed to whoever found the machine.",
      content: `UNSENT / DRAFT 03

Dear whoever finds this,

You don't know me. You're probably just poking
around an old machine in a storage unit, looking
for a reason to press ENTER.

There was one song we never got to finish.
People asked why we called this archive Volume 01.
I used to say it was because every archive is a
goodbye you keep postponing.

The audio is gone. The preserved name isn't.
That is enough. Names are how we agree to remember
something that isn't there anymore.

If you can, leave the directory working.
Leave the light on.

— M., 11.16.97`,
    },
  ],

  "ARCHIVE/GAMES": [
    {
      id: "savegame",
      name: "SAVEGAME.DAT",
      kind: "data",
      status: "ok",
      size: "64.0 KB",
      modified: "11.14.1997 02:13",
      created: "10.27.1997 23:12",
      docType: "savegame",
      description: "Binary save state. Structurally valid, though the last sector is unusual.",
      content: `0000  53 41 56 45 30 31 00 0A  FF 03 22 17  SAVE01....""
0010  4C 41 53 54 5F 54 52 41 4E 53 4D 49 53 53 49 4F  LAST_TRANSMISSIO
0020  4E 00 00 00 00 00 00 00  03 14 07 0B 1E           N............
0030  54 52 41 43 4B 5F 30 35  00 00 00 00 00 00 00 00  TRACK_05........
0040  45 4E 54 52 59 5F 55 4E  52 45 53 4F 4C 56 45 44  ENTRY_UNRESOLVED
0050  00 53 45 43 54 4F 52 20  55 4E 52 45 41 44 41 42  .SECTOR UNREADAB
0060  4C 45 FF FF FF FF FF 00  1A 4F 4B 00              LE.......OK.`,
    },
  ],

  "ARCHIVE/SYSTEM": [
    {
      id: "config",
      name: "CONFIG.SYS",
      kind: "system",
      status: "ok",
      size: "412 B",
      modified: "11.14.1997 02:59",
      created: "09.02.1997 18:40",
      docType: "config",
      description: "Boot configuration. Archive verification is enabled and was last run in 1997.",
      content: `DEVICE=C:\\DOS\\HIMEM.SYS
DEVICE=C:\\DOS\\EMM386.EXE NOEMS
FILES=40
BUFFERS=20
DOS=HIGH,UMB
LASTDRIVE=Z

REM ---------------------------------
REM ARCHIVE TOOLCHAIN — DO NOT REMOVE
REM VOLUME LABEL: ARCHIVE_01
REM VERIFY=ON
REM MANIFEST: A:\\ARCHIVE\\MUSIC\\LINER.NOT
REM LAST VERIFIED: 1997-11-14
REM ---------------------------------`,
    },
  ],

  "RECYCLE.BIN": [],
};

export const pathKey = (path: string[]): string => path.join("/");

export const getEntries = (path: string[]): FileEntry[] => DIRECTORY[pathKey(path)] ?? [];

export const findEntry = (path: string[], id: string): FileEntry | undefined =>
  getEntries(path).find((entry) => entry.id === id);

/** Every file in the drive (folders excluded). */
export const ALL_FILES: FileEntry[] = Object.values(DIRECTORY)
  .flat()
  .filter((entry) => entry.kind !== "folder");

export const FOUND_COUNT = ALL_FILES.filter((entry) => entry.status !== "missing").length;
export const MISSING_COUNT = ALL_FILES.filter((entry) => entry.status === "missing").length;

export const MUSIC_PATH = ["ARCHIVE", "MUSIC"];

export const breadcrumb = (path: string[]): string =>
  `A:\\${path.length ? path.join("\\") + "\\" : ""}`;

/** The identity is never stored on the missing entry itself — it lives in LINER.NOT. */
export const MISSING_TRACK_TITLE = "THE LAST GOODBYE";

/** Simulated, original motif data used only for the surviving tracks' previews. */
export const TRACK_MOTIFS: Record<string, number[]> = {
  track01: [392.0, 440.0, 523.25, 587.33, 659.25, 523.25],
  track02: [220.0, 233.08, 311.13, 349.23, 220.0, 174.61],
  track03: [329.63, 415.3, 493.88, 554.37, 659.25, 739.99],
  track04: [196.0, 164.81, 146.83, 130.81, 110.0],
};
