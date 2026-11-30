# INSERT DISK 404 — A Recovered Archive

An interactive, fictional 1997 computer. The visitor powers it on, watches a disk
inspection, explores a surviving music archive, discovers the identity of the one
unreadable track, runs a recovery verification and generates a recovery report.

**File 04-C · interactive fiction · React + Vite + TypeScript + Tailwind CSS**

> **Simulation notice.** This project does **not** access your computer, scan physical
> disks or recover real deleted files. Every directory, error and recovery result is
> predefined or generated for the story. The "audio previews" are browser-synthesized
> motifs. The missing track's audio is never recovered.

---

## 1. Run it locally

Requirements: **Node.js 18+** and npm.

```bash
npm install
npm run dev
```

Vite prints a local address (usually `http://localhost:5173`). Open it in a modern
browser. Sound starts only after your first click or key press (browser autoplay rules).

Production build:

```bash
npm run build
npm run preview
```

### The single-file deliverable

`npm run build` writes **`dist/index.html`** — a complete, self-contained copy of the
experience with all CSS and JavaScript inlined (via `vite-plugin-singlefile`). This is
the finished artifact to submit, copy to a laptop, or serve from any static host.
The Google Fonts link is the only external request; without internet the interface
falls back gracefully to local monospace fonts. The experience itself is entirely local.

To serve the built file:

```bash
cd dist
python3 -m http.server 8080
# open http://localhost:8080
```

You can also rename the built file to `index.html` and place it in any static directory.

### VS Code setup

1. Open this folder in VS Code (`File → Open Folder`).
2. Install the **ESLint** and **Prettier** extensions if desired (optional).
3. Open the integrated terminal (`Ctrl/Cmd + ~`) and run `npm install`, then `npm run dev`.
4. Do **not** use a static "Live Server" for development — it will not compile JSX/TSX.
   Use the Vite dev server above.
5. For a clean demo, run `npm run build && npm run preview`.

---

## 2. The eight scenes

| # | Scene | What happens |
|---|-------|--------------|
| 01 | **Computer power on** | Standby monitor → power switch → CRT warm-up, BIOS/POST messages, "PRESS ENTER TO START". |
| 02 | **Disk scanning** | Animated scan, directory/file-system/archive checks, `FILES FOUND: 09 / MISSING: 01`, warning + Continue. |
| 03 | **Main interface** | `INSERT DISK 404`, path bar, archive tree, file listing, inspector, disk health, recovery progress, status bar, persistent navigation guide. |
| 04 | **File explorer** | `A:\ARCHIVE` and `MUSIC`, `DOCUMENTS`, `GAMES`, `SYSTEM`; `RECYCLE.BIN` has a helpful empty state. Every folder can be left with Back, Root, breadcrumbs or Home. |
| 05 | **Missing file** | `TRACK05.WAV` is highlighted red. Opening it shows ERROR 404 / FILE NOT FOUND / DATA UNAVAILABLE / possible clue `LINER.NOT`. |
| 06 | **Investigate clues** | The document viewer shows the liner index, including `TRACK 05: THE LAST GOODBYE`, and logs the clue. `DIARY.TXT` and `LETTER.TXT` give the short backstory. |
| 07 | **Recovery verification** | Locked until the liner is inspected. Then a timed check reports the directory, file counts, missing entry and identified title — and explicitly says audio cannot be recovered. |
| 08 | **Final report** | Accurate report with counts, missing file, preserved title, `NOT RECOVERED`, `WORKING DIRECTORY RESTORED`, plus Return Home, Explore Again and recovery details. |

Every scene is a state of the **same application** inside one simulated CRT.

---

## 3. Simulated file system

```
A:\
├─ ARCHIVE\
│  ├─ MUSIC\
│  │  ├─ TRACK01.WAV      MORNING DRIVE           AVAILABLE
│  │  ├─ TRACK02.WAV      STATIC DREAMS           AVAILABLE
│  │  ├─ TRACK03.WAV      BLUE NEON               AVAILABLE
│  │  ├─ TRACK04.WAV      LAST TRANSMISSION       AVAILABLE
│  │  ├─ TRACK05.WAV      data unreadable         MISSING
│  │  └─ LINER.NOT        preserved track index   AVAILABLE
│  ├─ DOCUMENTS\
│  │  ├─ DIARY.TXT
│  │  └─ LETTER.TXT
│  ├─ GAMES\
│  │  └─ SAVEGAME.DAT
│  └─ SYSTEM\
│     └─ CONFIG.SYS
└─ RECYCLE.BIN\          EMPTY (helpful empty state, always escapable)
```

- Total files: **10**. Available: **9**. Missing: **1**.
- Music volume: **6** files checked, **5** available, **1** missing.
- The title `THE LAST GOODBYE` exists in the story data but is only revealed to the
  visitor through `LINER.NOT` (and post-verification results).
- Verification never marks the audio as recovered and never generates a playable file
  for `TRACK05.WAV`.

---

## 4. Controls

### Keyboard

| Key | Action |
|-----|--------|
| `↑` | Select previous item |
| `↓` | Select next item |
| `←` | Parent folder / leave current context |
| `→` | Open selected folder (or file) |
| `Enter` | Power on / continue / open selected item |
| `Backspace` | Return to previous directory |
| `Escape` | Close current document, player or dialog |
| `H` | Return to the root `A:\` (also closes an overlay) |
| `R` | Open recovery information (guidance, verification or report) |
| `S` | Open sound & display settings |
| `?` | Open help |

Enter on a focused button keeps the browser's native activation. Text inputs (if ever
added) are excluded from all shortcuts. Focus rings are visible, dialogs trap `Tab`,
and focus returns to the file list after closing a window.

### Mouse

- Single click a row to select it.
- Double-click to open it.
- Visible **Back**, **Root**, **Open**, **Home**, **Recovery**, **Help** and inspector
  buttons cover every action.

### Touch

- Tap to select.
- Use the visible **Open** button (top of the listing and in the inspector).
- Large 40px+ targets for primary actions; no action depends on hover.
- The persistent guide below the monitor swaps to tap-specific instructions.

---

## 4a. Sound system

All audio is synthesized with the Web Audio API — no audio files are loaded.
A single **centralized audio manager** (`src/lib/audio.ts`) owns one
`AudioContext`, one master gain, one compressor (so output can never clip or
distort), and one gain per category. Audio starts only after a user gesture,
and music previews stop when you change screens.

**Volume categories** (adjustable in SETTINGS, key `S`):

| Category | Sounds |
|----------|--------|
| System | Open, back, success, clue, report, power-on, BIOS beep |
| Keyboard | Selection ticks |
| Disk drive | Seek, scan ticks, floppy insertion, verify ticks |
| Error & warning | Error buzz, warning beeps |
| Ambient | CRT hum while the machine is powered |
| Music previews | Simulated track playback |

- **Master volume** slider + **mute** toggle + **test sound** button (plays one
  sound from each category).
- Settings persist in `localStorage` (`disk404-audio-v1`); display effects in
  `disk404-display-v1`.
- The ambient CRT hum starts on power-on and stops on power-off/restart.
- A dynamics compressor guarantees clean output at any volume — louder, never
  distorted.

**Display settings** (same panel): toggle CRT scanlines, screen flicker and the
phosphor sweep. Reduced-motion system preferences always take priority.

## 4b. Investigation objectives

The desktop shows a live objective strip (also listed in HELP):

1. **Locate the missing file** — open TRACK05.WAV in `A:\ARCHIVE\MUSIC`.
2. **Find its original identity** — inspect the surviving `LINER.NOT`.
3. **Verify the surviving archive** — run the recovery check (`R`).
4. **Generate the recovery report** — open the final report.

Progress is derived from real actions (error viewed → clue logged → verification
done → report opened), never assumed.

---

## 5. Suggested project map

The host project is React/Vite (the provided environment), so the requested modular
responsibilities live in TypeScript modules instead of plain `.js` files:

```
index.html                     page shell, title, font links
src/
├─ App.tsx                     screen state, navigation, keyboard, recovery orchestration
├─ index.css                   design tokens, CRT, responsive layout, animations
├─ data/
│  ├─ filesystem.ts            directories, metadata, documents, counts, sim motifs
│  └─ recovery.ts              verification checks and report lines
├─ lib/
│  └─ audio.ts                 WebAudio beeps + synthesized track previews
└─ components/
   ├─ Monitor shell pieces are composed in App.tsx
   ├─ BootScreen.tsx           Scene 01
   ├─ ScanScreen.tsx           Scene 02
   ├─ FileExplorer.tsx         Scene 03–05 shell: tree, listing, path, status
   ├─ Inspector.tsx            contextual metadata / error / preview panel
   ├─ DocumentViewer.tsx       Scene 06
   ├─ MissingFile.tsx          Scene 05 error dialog
   ├─ AudioPlayer.tsx          surviving-track simulated player
   ├─ RecoveryPanel.tsx        Scene 07 (locked / ready / running / done)
   ├─ ReportView.tsx           Scene 08
   ├─ HelpPanel.tsx            controls, objectives, story, disclaimer, restart
   ├─ SettingsPanel.tsx        sound volumes, mute, test, display effects
   ├─ Window.tsx               accessible retro modal + focus trap
   ├─ NavGuide.tsx             permanent navigation instructions
   └─ Icons.tsx                inline SVG icon set (no icon CDN)
```

### Shared state

`App.tsx` owns: current stage, power state, current path, selected entry, overlay,
clue-found flag, recovery status/revealed checks, report-seen flag, sound state, playing
track, and toasts. Child components are rendered from that single source of truth.

`filesystem.ts` owns data. `recovery.ts` owns checks. `audio.ts` owns sound. No component
reads a real file or touches disk APIs.

---

## 6. Two-member split

**Member 1 — UI/UX and frontend**
`index.html`, `src/index.css`, monitor/CRT design, all eight scenes, responsive rules,
document and error layouts, typography, visual states, modal styling.

**Member 2 — JavaScript and functionality**
`src/App.tsx`, `src/data/*`, `src/lib/audio.ts`, navigation, keyboard handler, mouse/touch
wiring, clue tracking, recovery verification timers, report generation and audio.

**Shared contract**
Stage names (`boot | scan | desktop`), overlay kinds, file entry shape, the clue flag,
and the two important paths (`A:\` and `A:\ARCHIVE\MUSIC`) are agreed before UI work.
Integrate early: the UI components accept data/props from the shared state rather than
reading files.

---

## 7. Testing checklist

### Functional
- [x] Power on works from Enter and from the physical power button.
- [x] Boot messages appear progressively and can be skipped with Enter.
- [x] Scan runs automatically and reports 9 found / 1 missing.
- [x] Every folder opens; every folder has Back / Root / Home.
- [x] All available documents and data files open in the viewer.
- [x] `TRACK05.WAV` is visually distinct and opens an ERROR 404 screen.
- [x] `LINER.NOT` reveals THE LAST GOODBYE and logs the clue.
- [x] Recovery is locked and guides the visitor before the clue is found.
- [x] Recovery verification animates checks and completes only with evidence.
- [x] The report shows 6 checked / 5 available / 1 missing and FILE STATUS NOT RECOVERED.
- [x] Return Home, Explore Again and View Recovery Details all work.
- [x] Restart returns the machine to standby and resets progress.
- [x] Missing audio is never playable or falsely recovered.

### Keyboard
- [x] Arrow keys move selection without page scroll.
- [x] Enter opens; Backspace navigates up; H returns to root.
- [x] Escape closes overlays; R opens recovery; focus is visible.
- [x] Native button activation is preserved; no shortcuts while typing.
- [x] Tab is trapped inside modal dialogs.

### Mouse / touch
- [x] Click selects; double-click opens.
- [x] Visible Open, Back, Root, Home, Recovery and Help controls.
- [x] Tap targets enlarged on small screens; no required hover state.
- [x] Complete journey possible with touch only.

### Visual / responsive
- [x] CRT scanlines, warm-up, subtle flicker and reduced-motion support.
- [x] No overlapping content; monitor bezel and props stay out of the screen controls.
- [x] Layout tested conceptually for 320px, tablet, laptop and desktop widths.
- [x] Fonts loaded with local monospace fallbacks.
- [x] Amber / green / red states remain readable with strong contrast.

### Sound & settings
- [x] Sounds are clearly audible without clipping or distortion.
- [x] Master volume, mute and all six category sliders work and persist after reload.
- [x] Test sound button plays one sound per category.
- [x] Ambient hum starts on power-on and stops on power-off/restart.
- [x] No audio plays before the first user gesture.
- [x] Display toggles (scanlines / flicker / sweep) apply and persist.
- [x] `S` opens settings; settings are reachable by mouse, touch and keyboard.

### Technical
- [x] `npm run build` completes successfully.
- [x] No external JS/CSS libraries beyond the provided stack and Google Fonts.
- [x] All generated imagery is CSS/SVG; no missing assets.
- [x] Simulation disclaimer visible in page footer and Help.

---

## 8. Demo script (2 minutes)

1. Press **POWER** / Enter and let the BIOS finish. Press Enter to start.
2. Watch the scan; point out the 09/01 split. Continue.
3. Open `ARCHIVE` → `MUSIC`; select `TRACK05.WAV` to show the red error and clue note.
4. Open `LINER.NOT`, scroll the preserved index, and highlight **THE LAST GOODBYE**.
   Notice the recovery progress mark as complete.
5. Open **RECOVERY** (`R`), run the check, then open the final report.
6. Use **View Recovery Details** to show the honest limit, then **Explore Again**.
7. Press `H` to return home and show the persistent navigation guide.

---

## 9. Deploying on Netlify

The project is ready for Netlify. The build produces a static `dist/` folder,
and a custom retro **404 page** (`public/404.html`) is included — Netlify serves
it automatically with a genuine HTTP 404 status for any missing URL.

### Option A — connect GitHub (recommended)

1. Push this project to a GitHub repository.
2. Go to [Netlify](https://app.netlify.com) → **Add new site → Import an
   existing project** → choose **GitHub** and select the repository.
3. Netlify reads `netlify.toml` automatically:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**. Netlify installs dependencies, builds the project and
   publishes `dist/`.
5. Every push to the connected branch redeploys automatically.

### Option B — manual deploy

1. Run `npm run build` locally.
2. In Netlify, choose **Add new site → Deploy manually** and drag the `dist/`
   folder onto the page.

### Testing the 404 page

After deployment, open these URLs on your live site:

| URL | Expected result | HTTP status |
|-----|-----------------|-------------|
| `/` | Computer simulation loads | 200 |
| `/nope` | Custom retro 404 page | 404 |
| `/deep/missing/route` | Custom retro 404 page | 404 |

The custom 404 page is a standalone HTML/CSS file (`public/404.html`) — it does
not depend on the React app or any JavaScript. Its **Return to website home**
and **Enter computer simulation** buttons both open `/`.

> Note: `npm run preview` (Vite) does **not** reproduce Netlify's 404 behaviour —
> it falls back to the app for unknown routes. Test the 404 page on the deployed
> Netlify URL, or open `dist/404.html` directly.

### AI disclosure

This project was built with AI assistance. The specific AI tools used are not
recorded here — **[TODO: list the AI tools used, e.g. model names, and what they
helped with]**. All code, story content and design decisions were reviewed and
tested by the project author before deployment.

## 10. Credits

- Type: **VT323** and **IBM Plex Mono** via Google Fonts.
- Icons: hand-authored inline SVG.
- Everything else: built for the FILE 04-C hackathon prompt.
- This is a work of fiction. Any resemblance to a real archive is a coincidence.
