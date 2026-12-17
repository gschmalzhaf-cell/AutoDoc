import type { MessageKey } from './i18n'
import type {
  MeetingNotesContent,
  NoteBlockProvenance,
  NoteItem,
  NotesStyle
} from './types'

export const NOTES_STYLE_OPTIONS: readonly NotesStyle[] = [
  'full',
  'summary',
  'actions',
  'decisions',
  'minutes'
] as const

export const NOTES_STYLE_LABELS: Record<NotesStyle, MessageKey> = {
  full: 'ui.notesStyle.full',
  summary: 'ui.notesStyle.summary',
  actions: 'ui.notesStyle.actions',
  decisions: 'ui.notesStyle.decisions',
  minutes: 'ui.notesStyle.minutes'
}

export const DEFAULT_NOTES_STYLE: NotesStyle = 'full'

export function isNotesStyle(value: unknown): value is NotesStyle {
  return typeof value === 'string' && (NOTES_STYLE_OPTIONS as readonly string[]).includes(value)
}

export function normalizeNotesStyle(value: unknown): NotesStyle {
  return isNotesStyle(value) ? value : DEFAULT_NOTES_STYLE
}

export function notesStyleStorageKey(meetingId: string): string {
  return `autodoc-notes-style:${meetingId}`
}

export function formatNotesClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function earliestNoteStartMs(
  item: Pick<NoteItem<NoteBlockProvenance>, 'sources'>
): number | null {
  if (item.sources.length === 0) return null
  return item.sources.reduce(
    (min, source) => Math.min(min, source.startMs),
    item.sources[0].startMs
  )
}

export interface NotesStyleMinutesLabels {
  keyTakeaways: string
  decision: string
  actionItem: string
}

export interface NotesMinutesEntry<
  TProvenance extends NoteBlockProvenance = NoteBlockProvenance,
  TItem extends NoteItem<TProvenance> = NoteItem<TProvenance>
> {
  id: string
  label: string
  startMs: number | null
  item: TItem
}

export function buildChronologicalMinutes<
  TProvenance extends NoteBlockProvenance,
  TItem extends NoteItem<TProvenance>
>(
  notes: MeetingNotesContent<TProvenance, TItem>,
  labels: NotesStyleMinutesLabels
): NotesMinutesEntry<TProvenance, TItem>[] {
  const entries: NotesMinutesEntry<TProvenance, TItem>[] = []
  for (const item of notes.keyTakeaways) {
    entries.push({
      id: `takeaway:${item.id}`,
      label: labels.keyTakeaways,
      startMs: earliestNoteStartMs(item),
      item
    })
  }
  for (const section of notes.sections) {
    for (const item of section.keyPoints) {
      entries.push({
        id: `point:${item.id}`,
        label: section.title,
        startMs: earliestNoteStartMs(item),
        item
      })
    }
    for (const item of section.supportingDetails) {
      entries.push({
        id: `detail:${item.id}`,
        label: section.title,
        startMs: earliestNoteStartMs(item),
        item
      })
    }
  }
  for (const item of notes.decisions) {
    entries.push({
      id: `decision:${item.id}`,
      label: labels.decision,
      startMs: earliestNoteStartMs(item),
      item
    })
  }
  for (const item of notes.nextSteps) {
    entries.push({
      id: `step:${item.id}`,
      label: labels.actionItem,
      startMs: earliestNoteStartMs(item),
      item
    })
  }
  return entries.sort(
    (a, b) => (a.startMs ?? Number.MAX_SAFE_INTEGER) - (b.startMs ?? Number.MAX_SAFE_INTEGER)
  )
}

/**
 * Filter a structured notes document to match the selected protocol type.
 * For `'minutes'`, all collections remain intact so callers can render them
 * chronologically via {@link buildChronologicalMinutes}.
 */
export function filterNotesForStyle<
  TProvenance extends NoteBlockProvenance,
  TItem extends NoteItem<TProvenance>,
  TNotes extends MeetingNotesContent<TProvenance, TItem>
>(notes: TNotes, style: NotesStyle): TNotes {
  switch (style) {
    case 'full':
    case 'minutes':
      return notes
    case 'summary':
      return {
        ...notes,
        keyTakeaways: [],
        sections: []
      }
    case 'actions':
      return {
        ...notes,
        overview: null,
        keyTakeaways: [],
        sections: [],
        decisions: []
      }
    case 'decisions':
      return {
        ...notes,
        overview: null,
        keyTakeaways: [],
        sections: [],
        nextSteps: []
      }
  }
}

export function styleShowsNextSteps(style: NotesStyle, nextStepsVisibleInFull: boolean): boolean {
  if (style === 'actions' || style === 'summary') return true
  if (style === 'full') return nextStepsVisibleInFull
  return false
}

function hasReadableText(...values: Array<string | null | undefined>): boolean {
  return values.some((value) => typeof value === 'string' && value.trim().length > 0)
}

function hasReadableNoteItem(item: NoteItem<NoteBlockProvenance>): boolean {
  return hasReadableText(item.title, item.text, item.topic, item.owner, item.deadline)
}

/** Whether a notes document has any readable content for the requested protocol type. */
export function hasNotesContentForStyle<
  TProvenance extends NoteBlockProvenance,
  TItem extends NoteItem<TProvenance>
>(
  notes: MeetingNotesContent<TProvenance, TItem> | null,
  style: NotesStyle = DEFAULT_NOTES_STYLE,
  options: { nextStepsVisibleInFull?: boolean } = {}
): boolean {
  if (!notes) return false
  const nextStepsVisibleInFull = options.nextStepsVisibleInFull ?? false
  switch (style) {
    case 'full':
      if (hasReadableText(notes.overview?.text)) return true
      if (notes.keyTakeaways.some(hasReadableNoteItem)) return true
      if (notes.decisions.some(hasReadableNoteItem)) return true
      if (nextStepsVisibleInFull && notes.nextSteps.some(hasReadableNoteItem)) return true
      return notes.sections.some(
        (section) =>
          hasReadableText(section.summary?.text) ||
          section.keyPoints.some(hasReadableNoteItem) ||
          section.supportingDetails.some(hasReadableNoteItem)
      )
    case 'summary':
      return (
        hasReadableText(notes.overview?.text) ||
        notes.decisions.some(hasReadableNoteItem) ||
        notes.nextSteps.some(hasReadableNoteItem)
      )
    case 'actions':
      return notes.nextSteps.some(hasReadableNoteItem)
    case 'decisions':
      return notes.decisions.some(hasReadableNoteItem)
    case 'minutes':
      return (
        notes.keyTakeaways.some(hasReadableNoteItem) ||
        notes.decisions.some(hasReadableNoteItem) ||
        notes.nextSteps.some(hasReadableNoteItem) ||
        notes.sections.some(
          (section) =>
            section.keyPoints.some(hasReadableNoteItem) ||
            section.supportingDetails.some(hasReadableNoteItem)
        )
      )
  }
}
