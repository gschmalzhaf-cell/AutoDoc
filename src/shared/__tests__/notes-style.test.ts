import { describe, expect, it } from 'vitest'
import type { MeetingNotesContent, NoteBlockProvenance, NoteItem } from '../types'
import {
  buildChronologicalMinutes,
  DEFAULT_NOTES_STYLE,
  earliestNoteStartMs,
  filterNotesForStyle,
  formatNotesClock,
  hasNotesContentForStyle,
  isNotesStyle,
  normalizeNotesStyle,
  NOTES_STYLE_OPTIONS,
  styleShowsNextSteps
} from '../notes-style'

function makeItem(id: string, text: string, startMs?: number): NoteItem<NoteBlockProvenance> {
  return {
    id,
    title: `${id}-title`,
    topic: null,
    owner: null,
    deadline: null,
    text,
    sources: startMs != null ? [{ startMs, endMs: startMs + 5_000 }] : [],
    provenance: 'generated'
  }
}

function makeNotes(): MeetingNotesContent<NoteBlockProvenance, NoteItem<NoteBlockProvenance>> {
  return {
    overview: { text: 'Overview text', sources: [], provenance: 'generated' },
    keyTakeaways: [makeItem('t1', 'Takeaway 1', 180_000)],
    sections: [
      {
        id: 's1',
        title: 'Roadmap',
        summary: { text: 'Roadmap summary', sources: [], provenance: 'generated' },
        keyPoints: [makeItem('kp1', 'Key point 1', 30_000)],
        supportingDetails: [makeItem('sd1', 'Detail 1')]
      }
    ],
    decisions: [makeItem('d1', 'Decision 1', 60_000)],
    nextSteps: [makeItem('a1', 'Action 1', 120_000)]
  }
}

describe('notes-style shared helpers', () => {
  it('validates and normalizes protocol types', () => {
    for (const style of NOTES_STYLE_OPTIONS) {
      expect(isNotesStyle(style)).toBe(true)
      expect(normalizeNotesStyle(style)).toBe(style)
    }
    expect(isNotesStyle('unknown')).toBe(false)
    expect(isNotesStyle(null)).toBe(false)
    expect(normalizeNotesStyle('invalid')).toBe(DEFAULT_NOTES_STYLE)
  })

  it('formats clock timestamps and finds earliest source start', () => {
    expect(formatNotesClock(0)).toBe('0:00')
    expect(formatNotesClock(65_000)).toBe('1:05')
    expect(formatNotesClock(-500)).toBe('0:00')
    expect(earliestNoteStartMs({ sources: [] })).toBeNull()
    expect(
      earliestNoteStartMs({
        sources: [
          { startMs: 90_000, endMs: 100_000 },
          { startMs: 15_000, endMs: 25_000 }
        ]
      })
    ).toBe(15_000)
  })

  it('filters notes according to each protocol type', () => {
    const notes = makeNotes()

    expect(filterNotesForStyle(notes, 'full')).toBe(notes)
    expect(filterNotesForStyle(notes, 'minutes')).toBe(notes)

    const summary = filterNotesForStyle(notes, 'summary')
    expect(summary.overview?.text).toBe('Overview text')
    expect(summary.decisions).toHaveLength(1)
    expect(summary.nextSteps).toHaveLength(1)
    expect(summary.keyTakeaways).toEqual([])
    expect(summary.sections).toEqual([])

    const actions = filterNotesForStyle(notes, 'actions')
    expect(actions.overview).toBeNull()
    expect(actions.decisions).toEqual([])
    expect(actions.nextSteps).toHaveLength(1)

    const decisions = filterNotesForStyle(notes, 'decisions')
    expect(decisions.overview).toBeNull()
    expect(decisions.decisions).toHaveLength(1)
    expect(decisions.nextSteps).toEqual([])
  })

  it('builds chronological minutes sorted by earliest timestamp with untimed items last', () => {
    const entries = buildChronologicalMinutes(makeNotes(), {
      keyTakeaways: 'Key Takeaways',
      decision: 'Decision',
      actionItem: 'Action Item'
    })
    expect(entries.map((e) => [e.label, e.item.text, e.startMs])).toEqual([
      ['Roadmap', 'Key point 1', 30_000],
      ['Decision', 'Decision 1', 60_000],
      ['Action Item', 'Action 1', 120_000],
      ['Key Takeaways', 'Takeaway 1', 180_000],
      ['Roadmap', 'Detail 1', null]
    ])
  })

  it('checks next-step visibility and content presence per protocol type', () => {
    expect(styleShowsNextSteps('full', false)).toBe(false)
    expect(styleShowsNextSteps('full', true)).toBe(true)
    expect(styleShowsNextSteps('summary', false)).toBe(true)
    expect(styleShowsNextSteps('actions', false)).toBe(true)
    expect(styleShowsNextSteps('decisions', true)).toBe(false)

    const onlyOverview: MeetingNotesContent<NoteBlockProvenance, NoteItem<NoteBlockProvenance>> = {
      overview: { text: 'Just overview', sources: [], provenance: 'generated' },
      keyTakeaways: [],
      sections: [],
      decisions: [],
      nextSteps: []
    }
    expect(hasNotesContentForStyle(onlyOverview, 'full')).toBe(true)
    expect(hasNotesContentForStyle(onlyOverview, 'summary')).toBe(true)
    expect(hasNotesContentForStyle(onlyOverview, 'actions')).toBe(false)
    expect(hasNotesContentForStyle(onlyOverview, 'decisions')).toBe(false)
    expect(hasNotesContentForStyle(onlyOverview, 'minutes')).toBe(false)
  })
})
