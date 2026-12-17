import type { NotesStyle } from '../../../shared/types'
import { isNotesStyle, notesStyleStorageKey } from '../../../shared/notes-style'

export function readStoredNotesStyle(meetingId: string): NotesStyle | null {
  try {
    const stored = window.localStorage.getItem(notesStyleStorageKey(meetingId))
    return isNotesStyle(stored) ? stored : null
  } catch {
    return null
  }
}

export function writeStoredNotesStyle(meetingId: string, style: NotesStyle): void {
  try {
    window.localStorage.setItem(notesStyleStorageKey(meetingId), style)
  } catch {
    // The style is a cosmetic preference; failing to persist it is harmless.
  }
}
