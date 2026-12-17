# Changelog

All notable changes to AutoDoc are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.10.0] — 2026-12-17

### Added

- Synced with upstream AutoDoc `v1.3.5` and `v1.3.6` while preserving all
  **Gideon's Notizen** features (Mistral API mode, selectable protocol types,
  Launch-at-Login toggle, Diagnostic Report, cozy blue theme, German KI
  terminology, and fork GitHub auto-updater):
  - **Per-recording meeting language selection when reprocessing** (`#99`):
    change a meeting's language in the Reprocess section to regenerate both
    transcript and notes in the new language (works with both local Ollama and
    Mistral API).
  - **Google Calendar picker**: choose up to 25 Google calendars (including
    shared and team calendars) in Settings and onboarding.
  - **macOS Calendar (local)**: connect calendars already configured in Apple
    Calendar (iCloud, Exchange, Google) with no extra sign-in, deduplicated
    against connected accounts.
  - **Outlook (classic) on Windows**: connect the local Outlook (classic)
    desktop calendar with no sign-in and offline cache support.
  - **Overlapping meeting chooser**: when multiple calendar meetings overlap a
    call, Gideon's Notizen asks which meeting you are in and supports
    "Always pick it" for recurring series.
  - **Upcoming redesign & What's new**: calendar color/source badges,
    stale-cache indicator, cancellable calendar connections, one-time
    post-update release card, and **Settings › About › What's new**.

### Fixed

- Recording auto-stop reliability for minimized, hidden, covered, fullscreen,
  or browser-tab meetings while the microphone is active (`#106`).
- Faster app quit without ~60s stalls (interrupted notes resume on next start),
  midnight/timezone day-group fixes, all-day event formatting, and updater fix
  so update checks no longer cancel an in-progress install.

### Security

- Upgraded to Electron `44.12.0` (Chromium/V8 fixes, Node.js `24.23.0`) and
  patched `dompurify`, `js-yaml`, `fast-uri`, `qs`, `fflate`, and `cross-spawn`.

## [1.9.1] — 2026-11-21

### Fixed

- Replaced remaining visible `AutoDoc` references across all UI strings,
  translations, main-process notifications, AI assistant prompts, PDF exports,
  diagnostic reports, the Windows uninstaller prompt, and the Windows installer
  filename (`gideons-notizen-1.9.1-setup.exe`).
- Fixed German AI/KI terminology consistency in Settings and Onboarding
  („KI fragen“ instead of mixed „Ask AI“, plus consistent formal „Sie“ in the
  diagnostic report description).

## [1.9.0] — 2026-11-20

### Changed

- Rebranded the application to **Gideon's Notizen** (window title, sidebar,
  onboarding, video watermark, tray, and installer metadata) to clearly
  distinguish this fork from upstream AutoDoc.
- Redesigned the UI with a **cozy, playful blue** color palette for both light
  and dark modes, soft ambient background glow, springy micro-interactions, and
  a matching blue app icon.
- Updated `README.md` with Gideon's Notizen branding, an explicit fork notice
  linking to `DuetDisplay/AutoDoc`, and a comparison table highlighting all
  differences from upstream.

## [1.8.0] — 2026-11-18

### Added

- Merged upstream AutoDoc 1.3.4 into this fork. Highlights: **Ask about this
  meeting** opens Ask AI from a recording with the search limited to that
  meeting, Ask AI prepares its search index in the background with progress,
  and Ask AI is marked Beta with a one-time notice.
- Ask AI answers faster and more accurately by searching passages from meeting
  notes and transcripts; source links open the recording at the matching moment.
- Follow-up questions stay focused on the same meeting and replies use the
  language of the question.

### Changed

- Ask AI availability follows upstream 1.3.4: shown on computers with a
  supported GPU notes model, hidden on other computers (recording,
  transcription, and notes remain available).
- Crash reporting excludes window and meeting titles and reduces duplicate
  reports and reports for expected events.

### Fixed

- Ask AI source links no longer accumulate across follow-up questions or include
  duplicate links; asking about recording counts returns the count without
  unnecessary source links.
- Mac speech-model downloads can use ModelScope or hf-mirror when Hugging Face
  is unavailable and are checked against pinned hashes; the Ollama runtime
  download is verified and resumable; the local AI server restarts more
  promptly after an unexpected exit.
- A Google Calendar connection that can no longer sync asks you to reconnect.
- An interrupted quit or update installation no longer leaves AutoDoc unable to
  start new recordings; a failed recording start no longer stops a running
  recording; recordings cannot be deleted while recording, saving, or
  transcribing; on Windows, recording audio is encrypted after transcription
  even if the recording was opened during processing.

### Fork features retained

- Mistral API mode for notes and Ask AI (Settings section, onboarding, live
  model list, model picker, API key replacement).
- Protocol-type selection for meeting notes.
- Launch-at-login toggle in Settings.
- In-app updates from this fork's own GitHub releases.
- Diagnostic report in Settings.

## [1.7.0] — 2026-11-10

### Added

- Settings now has a **Diagnostic report** section. One click creates a
  Markdown report with the app version, AI engine and models, transcription
  backend, non-sensitive settings, the recent diagnostic event trail, and the
  sanitized tail of the error log. The report can be copied to the clipboard or
  saved to the Downloads folder (AutoDoc subfolder) and opened in the file
  manager. It never includes transcripts, meeting content, or credentials, so
  it can be shared directly to find errors and improve quality.


## [1.6.1] — 2026-11-10

### Added

- In-app updates now come from this fork's own GitHub releases. The app checks
  `gschmalzhaf-cell/AutoDoc` on launch and every 4 hours, downloads a newer
  release automatically, and asks via the update banner whether to install it
  now or later. The Settings page still offers a manual check.

### Changed

- Release builds now attach electron-builder's `latest.yml` update manifest to
  each GitHub release, which the updater requires, and the baked publish target
  points to this fork instead of the upstream repository.


## [1.6.0] — 2026-11-10

### Added

- Meeting notes can now be displayed as different protocol types. A selector
  above the notes offers:
  - **Full notes** — the complete categorized document (unchanged default),
  - **Brief summary** — overview plus decisions and next steps,
  - **Action list** — next steps as a checklist with owners and deadlines,
  - **Decision log** — decisions only,
  - **Chronological minutes** — every note sorted by its position in the
    transcript, with clickable timestamps.
  The choice is remembered per meeting. Styles are deterministic views of the
  same generated notes; editing stays available in the full view.


## [1.5.5] — 2026-11-10

### Added

- Settings now exposes the **Launch at login** toggle. AutoDoc already
  registered itself with the operating system at startup, but the preference was
  never visible in the UI; the new switch in Settings shows the current state
  and turns automatic startup on or off.


## [1.5.4] — 2026-11-10

### Added

- The Mistral chat model picker is now a visible dropdown listing the models
  fetched for the connected key, with an "Other model…" entry for typing any
  model ID. Selecting a model applies it immediately, and the section shows how
  many models the key can access — a direct confirmation that the Mistral
  connection works.

### Fixed

- Connecting a key now distinguishes "Mistral could not be reached" (network
  problems) from "The API key was rejected" (invalid credentials), so failures
  are no longer misreported as a bad key.


## [1.5.3] — 2026-11-10

### Added

- The Mistral model picker in Settings now shows the models that are actually
  available for the connected API key, fetched live from the Mistral API
  (non-chat models such as embeddings and moderation are filtered out). The
  static suggestions remain as a fallback, and free entry of any model ID is
  unchanged.


## [1.5.2] — 2026-11-10

### Added

- Settings → Mistral API now includes a chat model picker: choose
  `mistral-small-latest`, `mistral-medium-latest`, `mistral-large-latest`, and
  other suggested models, or type any Mistral model ID. The selection is saved
  with the app's preferences and used for notes and Ask AI.
- A **Change API key** action replaces a stored Mistral API key with a new one
  without disconnecting first.

### Fixed

- **Disconnect** in Settings now wins over a `MISTRAL_API_KEY` environment
  variable for the current session, so the app no longer silently reconnects
  to Mistral after disconnecting.


## [1.5.1] — 2026-11-10

### Added

- Settings now has a **Mistral API** section: enter or disconnect the Mistral
  API key at any time, not only during onboarding. The section shows the
  current connection state and validates the key against the Mistral API
  before saving it.


## [1.5.0] — 2026-11-10

### Added

- Mistral API mode is now selectable in the app. During onboarding, the AI setup
  step offers **Use Mistral API** with an API key field; the key is validated
  against the Mistral API and stored in AutoDoc's preferences, so no environment
  variable is required.
- The sidebar shows **Mistral connected** while notes and Ask AI run on Mistral,
  and Settings shows the active Mistral chat model.


## [1.4.0] — 2026-11-10

### Added

- AutoDoc can run its notes and Ask AI on the [Mistral API](https://mistral.ai)
  instead of the managed local Ollama runtime. Set `MISTRAL_API_KEY` to switch;
  `AUTODOC_MISTRAL_MODEL`, `AUTODOC_MISTRAL_EMBEDDING_MODEL`, and
  `MISTRAL_BASE_URL` control the models and endpoint, and
  `AUTODOC_LLM_PROVIDER=ollama` restores the local runtime. Meeting audio
  still transcribes on-device; see `docs/MISTRAL.md` for details.

## [1.3.6] — 2026-12-16

### Added

- **Choose your Google calendars.** Settings and calendar onboarding list a
  Google account's calendars, so you can pick which ones AutoDoc reads,
  including shared and team calendars (up to 25). A Google account connected
  before 1.3.6 keeps syncing its main calendar; sign in to Google once more to
  choose others. AutoDoc now asks Google for read-only access to your
  calendar list.
- **macOS Calendar on Mac.** Connect "macOS Calendar (local)" to read the
  calendars already in the Calendar app, including iCloud and Exchange, and
  choose which ones AutoDoc uses. AutoDoc asks for calendar access when you
  connect, and tells you if every chosen calendar disappears. Events that also
  come from a connected Google or Microsoft account appear once.
  ([#107](https://github.com/DuetDisplay/AutoDoc/issues/107))
- **Local Outlook (classic) calendar on Windows.** If the classic Outlook
  desktop app is installed, Settings, Upcoming, and calendar onboarding offer
  "Connect Outlook (classic)". AutoDoc reads the default calendar of the
  Outlook profile on this computer, with no sign-in. Recurring events,
  Teams and Zoom links, and attendees are included. Outlook must be open to
  connect and sync, and AutoDoc says when Outlook is open but not ready yet.
  While Outlook is closed, Upcoming keeps the events from the last sync, also
  after AutoDoc restarts. AutoDoc never starts Outlook itself. Thanks to
  [@Indigo744](https://github.com/Indigo744) for contributing this
  ([#105](https://github.com/DuetDisplay/AutoDoc/pull/105)).
- **Which meeting is this?** When two calendar meetings overlap a call,
  AutoDoc asks which one you're in, in the recording notification and in the
  app, and names the recording after your choice. The live recording bar shows
  the chosen meeting. A repeating meeting can be picked automatically with
  "Always pick it". Declined and cancelled meetings are left out.
- **Upcoming redesign.** Each meeting shows its calendar's colour and source.
  Upcoming keeps the last events when a calendar can't update, and says when
  they're from. Calendar connections can be cancelled while they're waiting.
- **What's new.** After an update that adds features, a card shows what's new
  once. Settings › About › What's new shows it again, with a link to this
  changelog.
- An auto-record Series rule now applies to every occurrence of the series,
  including the same series from both Google and macOS Calendar.

### Fixed

- All-day events in Upcoming show "All day" instead of
  "12:00 AM - 12:00 AM".
- Quitting AutoDoc no longer stalls for about a minute before it closes, and
  notes interrupted by quitting resume on the next start.
- Upcoming's day groups follow midnight and time-zone changes, and Google
  all-day events use the right date in every time zone.
- When a Zoom meeting and a browser tab are both open, AutoDoc picks the
  meeting window, not an idle app window or tab.
- On Mac, the Recordings page no longer re-reads your calendars every 2
  seconds while it is open.
- An update check no longer cancels an update that is already installing.
- Calendar event IDs no longer appear in app logs.

## [1.3.5] — 2026-12-08

### Added

- A meeting's language can be changed after recording. Pick a language in the
  meeting's Reprocess section, then reprocess the transcript: the transcript
  and notes are redone in that language. The speech model is checked and
  downloaded when the language is picked, and the meeting keeps its previous
  language if the new transcript fails. Thanks to
  [@sebnaf](https://github.com/sebnaf) for contributing this
  ([#99](https://github.com/DuetDisplay/AutoDoc/pull/99)).
- The language picked for a reprocess, and its download progress, stay in place
  when you leave the meeting page and come back. The language picker and
  Reprocess buttons are disabled while a meeting is still recording.

### Fixed

- Recordings no longer stop when the meeting window is minimised, hidden,
  covered, full screen or on another desktop while the meeting app (or browser,
  for Google Meet) still uses the microphone. Meetings that really end still
  stop automatically, usually within about 45 seconds. A browser meeting keeps
  recording while another tab in that browser is still using the microphone.
  ([#106](https://github.com/DuetDisplay/AutoDoc/issues/106))
- On Windows, a Google Meet recording in a browser stops once the meeting tab
  closes, unless another tab in that browser is still using the microphone.
- Auto-stop works when a calendar event links a different meeting app from the
  one being recorded, such as a Meet link on a Zoom call.
- If a transcript is reprocessed while notes are being generated, the notes are
  regenerated from the new transcript.
- On Windows, switching a meeting back to English no longer reruns the full
  speech-engine setup when English is already installed.

### Security

- Electron 44.12.0 (Chromium and V8 security fixes, Node.js 24.23.0) and
  patched dompurify, js-yaml, fast-uri, qs, fflate and cross-spawn.

## [1.3.4] — 2026-11-17

### Added

- **Ask about this meeting** opens Ask AI from a recording with the search
  limited to that meeting. Clear the filter to search across all meetings.
- Ask AI prepares its search index in the background and shows its progress.
- Ask AI is marked Beta, with a one-time notice explaining what to expect.

### Changed

- Ask AI answers faster and more accurately by searching passages from meeting
  notes and transcripts. Source links open recordings at the corresponding
  moments.
- Follow-up questions stay focused on the same meeting, and replies use the
  language of the question.
- Ask AI is available on computers using the `qwen3:4b-instruct` model with
  GPU acceleration. Other computers no longer show Ask AI and skip its
  associated downloads and indexing. Recording, transcription, and notes
  remain available.
- Crash reporting excludes window and meeting titles and reduces duplicate
  reports and reports for expected events, such as cancelled calendar
  connections and temporary network errors.

### Fixed

- Ask AI source links no longer accumulate across follow-up questions or
  include duplicate links to the same moment.
- Asking whether you have recordings returns the recording count without
  unnecessary source links. Short English questions receive English replies.
- Mac speech-model downloads can use ModelScope or hf-mirror when Hugging Face
  is unavailable, including in mainland China. Downloaded files, including the
  English Mac model, are checked against pinned hashes.
- The Ollama runtime download is verified and can resume after interruption.
- AutoDoc restarts its local AI server more promptly if it exits unexpectedly.
- A Google Calendar connection that can no longer sync asks you to reconnect.
- An interrupted quit or update installation no longer leaves AutoDoc
  indefinitely unable to start new recordings.
- A failed recording start no longer stops a recording already in progress.
- Recordings cannot be deleted while recording, saving, or transcribing.
  If a recording chunk cannot be saved, AutoDoc stops capture and explains
  what happened.
- On Windows, recording audio is encrypted after transcription finishes even
  if the recording was opened during processing.

### Known limitation

- Ask AI source links show passages that were searched, which may include
  passages the answer did not use. A question with no answer in your
  meetings can still show source links and a passage-count line.

## [1.3.3] — 2026-10-30

### Added

- AutoDoc's interface is available in 27 languages. New installs choose the app
  language at the start of onboarding, and it can be changed anytime in Settings.
- Light and Dark appearance, with a switch in the sidebar and in Settings.
- When you update, a one-time card lets you choose the app language and
  appearance, and your meeting language if you haven't chosen one yet.
- If video capture stops and a recording continues with audio only, AutoDoc
  reminds you after five minutes and lets you stop the recording.
- A one-time prompt invites you to star AutoDoc on GitHub.

### Fixed

- If the disk fills up while a recording is being processed, AutoDoc keeps the
  recording and shows an alert with **Retry** instead of failing. Update and
  onboarding downloads show the same alert.
- On Windows PCs whose graphics card doesn't have enough free memory,
  transcription uses the CPU for that recording instead of failing, and AutoDoc
  explains why.
- Recordings larger than 2 GB are encrypted reliably.
- Meeting language names start with a capital letter in every app language, and
  unavailable languages explain why they can't be chosen.
- Banners, popovers and dialogs fit in every language and window size, with
  clearer keyboard focus and better contrast.

### Security

- Updated Electron to 44.10.0, which includes Node.js security fixes.

## [1.3.2] — 2026-10-27

This release updates AutoDoc’s underlying runtime and networking components with security fixes for macOS and Windows. We recommend updating to the latest version.

## [1.3.1] — 2026-10-20

### Fixed

- Auto-record prefers the timed meeting over all-day calendar events. The selected
  event stays attached to the recording. ([#55](https://github.com/DuetDisplay/AutoDoc/issues/55))
- Slack auto-record waits until a huddle is joined and selects its call window
  instead of Slack's main or pre-join window. Ambiguous windows produce a visible
  **Select window** prompt, including when AutoDoc is minimized on Windows.
- Auto-record shows an **AI notes started** notice with the meeting name and a
  **Stop** button. Notification text wraps, and only windows chosen by the user
  are remembered for later recordings.
- Video capture recovery keeps healthy microphone and system audio running.
  Recording continues with audio if video cannot recover, and exported video
  preserves the meeting timeline across recovery gaps.
- Updates wait until recordings, meeting processing, and speech model downloads
  finish. Quitting saves the current recording before closing.
  ([#66](https://github.com/DuetDisplay/AutoDoc/issues/66))
- Interrupted recordings recover from retained capture files on the next launch.
  Windows also keeps recordings readable after an unexpected shutdown during the
  app's first launch. Recovery preserves surviving audio; it cannot recreate
  audio that was never captured. ([#57](https://github.com/DuetDisplay/AutoDoc/issues/57))
- Transcription waits for missing speech models to download and resumes after
  setup, including meetings that exhausted automatic retries. Repeated Retry
  clicks no longer cause bursts of immediate failures.
  ([#67](https://github.com/DuetDisplay/AutoDoc/issues/67))
- Windows notes generation pulls a missing notes model and makes one recovery
  attempt after an Ollama exit. After Windows wakes, background restarts wait for
  GPU drivers and pause after repeated failures. Notes jobs can start a stopped
  engine without replacing one that is still starting.
  ([#46](https://github.com/DuetDisplay/AutoDoc/issues/46))
- Windows notes models can load when the user profile path contains non-ASCII
  characters. Existing models move to a compatible path without downloading
  again. If the model file still cannot be opened, AutoDoc shows **Notes model
  unavailable** until the user retries instead of repeatedly restarting.
  ([#68](https://github.com/DuetDisplay/AutoDoc/issues/68))
- Google Calendar asks users to reconnect when required permission is missing or
  expired, instead of continuing to poll a broken connection.
  ([#49](https://github.com/DuetDisplay/AutoDoc/issues/49))
- Meetings with no accepted note content show **No notes were generated** rather
  than a notes failure. The meeting-language introduction no longer names a
  specific version.
- Diagnostic logs remain valid JSON when titles contain brackets or quotes.
  Auto-record diagnostics omit window and meeting titles, and Windows errors
  redact the full user name.

### Known limitations

- The transcription and notes limitations listed under 1.3.0 still apply.
- Recovery of interrupted recordings does not establish that every cause of a
  stalled Stop or lost meeting detection has been fixed.
- The non-ASCII Windows profile fix has unit coverage; verification with a real
  Windows account whose name contains non-ASCII characters is still pending.

## [1.3.0] — 2026-10-14

### Added

- Support for 27 meeting languages on Apple Silicon Macs and Windows PCs,
  including Japanese, Simplified Chinese, and Korean. Transcripts and notes
  use the selected meeting language, with a speech model matched to that language.
- A meeting-language step during onboarding. Onboarding and Settings show
  language availability and first-use download sizes, with progress while the
  required speech models download.
- An **Open-source licenses** view in Settings → About with model attributions
  and notices for the bundled and downloaded speech runtimes.

### Changed

- On 8 GB Macs and low-spec PCs, meetings stay in English: other languages need
  larger AI models than these devices can run. Settings explains unavailable
  languages and flags slower CPU transcription.
- Overview sentences are checked against the meeting notes to remove unsupported
  claims. Smarter **Key Takeaways** selection chooses from the notes shown in the
  meeting. Devices using the small notes model, including 8 GB devices, skip the
  overview check and keep ranked Key Takeaways.

### Known issues

- Long Japanese meetings on AMD/Intel Windows PCs can occasionally lose passages
  from the transcript.
- European-language transcripts on PCs using CPU transcription can be less
  accurate than on supported NVIDIA GPUs, especially in Latvian, Ukrainian,
  Estonian, and French.
- While **Next Steps** is hidden, action items are omitted from notes on both
  platforms and in every language, including English. Information mistakenly
  classified as an action item can also be lost.
- Notes for very short Mandarin meetings (about 90 seconds) may not be generated.
  Longer Mandarin meetings are not affected.
- Notes for Greek meetings take longer to generate than for other languages.

## [1.2.0] — 2026-09-21

### Added

- A new notes format: the meeting title and a Summary, topics from the conversation, nested supporting details, and playable timestamps.
- Copy notes as plain text, and export the same notes as PDF, Word, or Markdown.
- Optional feedback on whether a finished note was useful. The meeting itself stays on the computer.
- Qwen 3 for notes and Ask AI on machines with enough memory. 8 GB Macs and Windows PCs use a smaller notes model and a lighter processing path.

### Changed

- Windows transcription profiles are chosen automatically. If the GPU fails on one recording, that recording finishes on CPU and the next recording tries the GPU again.
- Notes recover when the local model stalls or returns a bad response.
- On Windows, notes can use a capable discrete GPU.
- Low-memory transcription and notes failures explain what happened and how to retry.
- Older meetings keep their current notes until they are reprocessed.

### Fixed

- Dismissing a meeting-detected prompt no longer brings the AutoDoc window forward.
- Auto-record for a recurring series stays set after the calendar syncs.
- Pasting copied notes into Notion no longer drops in a second copy.
- A failed reprocess keeps the transcript and notes that were already saved.

## [1.1.3] — 2026-08-17

### Changed

- Documented the 8 GB Windows notes experience: notes still run locally, but
  they use more RAM, take longer, and the machine will feel pinned until they
  finish. 8 GB remains the minimum; 16 GB is the comfortable default.

### Fixed

- Clicking **Email Us** opens the default mail client without leaving leftover
  “Draft opened in your email app.” text in the sidebar or onboarding.

## [1.1.1] — TBD

### Added

- A persistent **Email Us** action that safely opens the user's default mail
  client and offers a copy-address fallback when a draft cannot be opened.
- A non-blocking feedback prompt on Upcoming and AI Notes after meaningful
  foreground use, with one optional reminder and permanent dismissal.

### Changed

- Windows capture recovery now preserves available microphone and system audio
  when screen video cannot be recovered, and saved meetings clearly indicate
  when video ended early.
- Opted-in analytics can distinguish confirmed app-version transitions from
  fresh installs. No version event is sent before consent.

### Fixed

- Dismissing the meeting-detected prompt no longer shows, restores, or brings
  the main AutoDoc window to the front.
- Slack Huddles are preferred over Slack overlay windows in the Windows capture
  picker, preventing the screen-share title-bar/overlay issue.

### Security

- Updated Electron, the automatic updater, PostHog/DOMPurify, React Router,
  Sentry, and affected transitive runtime packages to supported patched
  versions.

## [1.1.0] — 2026-07-27

### Added

- Windows 10+ support for x64 Intel and AMD PCs, including meeting detection,
  screen/microphone/system-audio capture, system-tray integration, and a signed
  installer.
- On-device Windows transcription with NVIDIA NeMo Parakeet TDT 0.6B v3.
  Compatible DirectML GPUs use hardware acceleration; CPU transcription remains
  available when acceleration is unavailable.
- Public repository documentation: README, privacy policy, security policy,
  contributing guide, self-hosting guide, and community templates.

### Changed

- Windows processing now adapts concurrency and model execution to available
  processors, memory, and GPU capabilities.
- Release automation now requires and publishes both the macOS DMG and Windows
  installer, including their updater metadata.
- Product, privacy, installation, self-hosting, and support documentation now
  cover both macOS and Windows.

### Security

- Windows encryption keys are protected by DPAPI through Electron `safeStorage`
  when available. If `safeStorage` is unavailable, the key is stored locally
  without operating-system protection; meeting data remains encrypted at rest
  with AES-256-GCM.

## [1.0.0] — 2026-06-29

First public release of AutoDoc.

### Added

- Local-first meeting recording with multi-track capture (screen, microphone,
  system audio).
- On-device transcription with whisper.cpp and Apple MLX acceleration.
- Two-stream speaker diarization with calendar-aware name suggestions.
- AI meeting notes (Decisions, Action Items, Information, Discussion, Status
  Updates) via local Ollama.
- Ask AI — chat with your meetings, entirely on-device.
- Google and Microsoft calendar integration with per-event auto-record.
- Automatic meeting detection for Zoom, Google Meet, Teams, Webex, and Slack.
- Full-text search across transcripts and notes with deep linking.
- AES-256-GCM encryption at rest, keyed via macOS Keychain.
- Opt-in analytics and crash reporting.

[Unreleased]: https://github.com/DuetDisplay/AutoDoc/compare/v1.3.6...HEAD
[1.3.6]: https://github.com/DuetDisplay/AutoDoc/compare/v1.3.5...v1.3.6
[1.3.5]: https://github.com/DuetDisplay/AutoDoc/compare/v1.3.4...v1.3.5
[1.3.4]: https://github.com/DuetDisplay/AutoDoc/compare/v1.3.3...v1.3.4
[1.3.3]: https://github.com/DuetDisplay/AutoDoc/compare/v1.3.2...v1.3.3
[1.3.2]: https://github.com/DuetDisplay/AutoDoc/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/DuetDisplay/AutoDoc/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/DuetDisplay/AutoDoc/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/DuetDisplay/AutoDoc/compare/v1.1.3...v1.2.0
[1.1.3]: https://github.com/DuetDisplay/AutoDoc/compare/v1.1.2...v1.1.3
[1.1.1]: https://github.com/DuetDisplay/AutoDoc/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/DuetDisplay/AutoDoc/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/DuetDisplay/AutoDoc/releases/tag/v1.0.0
