import { useT } from '../services/i18n'
import { useEffect, useState, type ReactElement } from 'react'
import type {
  MeetingNotesContent,
  MeetingNotesV2,
  NoteItem,
  NoteSourceRange,
  NotesStyle
} from '../../../shared/types'
import {
  buildChronologicalMinutes,
  DEFAULT_NOTES_STYLE,
  earliestNoteStartMs,
  formatNotesClock,
  isNotesStyle,
  NOTES_STYLE_LABELS,
  NOTES_STYLE_OPTIONS
} from '../../../shared/notes-style'
import { readStoredNotesStyle, writeStoredNotesStyle } from '../lib/notes-style-storage'
import { NotesV2Document } from './NotesV2Document'
import { renderNoteMarkup } from './NoteMarkup'

const NOTES_COLUMN = 'mx-auto w-full max-w-[560px]'

function ItemMeta({
  item,
  onSeek
}: {
  item: NoteItem
  onSeek: (startMs: number) => void
}): ReactElement | null {
  const startMs = earliestNoteStartMs(item)
  const owner = item.owner?.trim()
  const deadline = item.deadline?.trim()
  if (startMs == null && !owner && !deadline) return null
  return (
    <span className="ml-1.5 text-[11.5px] text-ink-muted">
      {startMs != null ? (
        <button type="button" className="font-mono hover:underline" onClick={() => onSeek(startMs)}>
          {formatNotesClock(startMs)}
        </button>
      ) : null}
      {owner ? <span className="ml-1.5">({owner})</span> : null}
      {deadline ? <span className="ml-1.5">· {deadline}</span> : null}
    </span>
  )
}

function ItemList({
  items,
  onSeek,
  showCheckbox
}: {
  items: readonly NoteItem[]
  onSeek: (startMs: number) => void
  showCheckbox?: boolean
}): ReactElement {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id} className="text-[13px] text-ink leading-relaxed">
          {showCheckbox ? (
            <span className="mr-1.5 inline-block">{item.completed ? '☑' : '☐'}</span>
          ) : (
            <span className="mr-1.5 inline-block text-ink-faint">•</span>
          )}
          {item.title ? <strong className="font-semibold">{item.title}: </strong> : null}
          {renderNoteMarkup(item.text)}
          <ItemMeta item={item} onSeek={onSeek} />
        </li>
      ))}
    </ul>
  )
}

function StyleSection({
  heading,
  items,
  onSeek,
  showCheckbox
}: {
  heading: string
  items: readonly NoteItem[]
  onSeek: (startMs: number) => void
  showCheckbox?: boolean
}): ReactElement | null {
  if (items.length === 0) return null
  return (
    <section className={`${NOTES_COLUMN} border-t border-border pt-4`}>
      <h3 className="mb-2 text-[17px] font-semibold text-ink">{heading}</h3>
      <ItemList items={items} onSeek={onSeek} showCheckbox={showCheckbox} />
    </section>
  )
}

export function NotesStyleDocument({
  notes,
  title,
  meetingSpan,
  onSeek,
  onWrite,
  style: controlledStyle,
  defaultStyle,
  onStyleChange
}: {
  notes: MeetingNotesV2
  title: string | undefined
  meetingSpan: readonly NoteSourceRange[]
  onSeek: (startMs: number) => void
  onWrite: (content: MeetingNotesContent) => void
  style?: NotesStyle
  defaultStyle?: NotesStyle
  onStyleChange?: (style: NotesStyle) => void
}): ReactElement {
  const t = useT()
  const [uncontrolledOverride, setUncontrolledOverride] = useState<{
    meetingId: string
    style: NotesStyle | null
  } | null>(null)
  const [fetchedDefaultStyle, setFetchedDefaultStyle] = useState<NotesStyle>(
    defaultStyle ?? DEFAULT_NOTES_STYLE
  )

  useEffect(() => {
    if (controlledStyle !== undefined || defaultStyle !== undefined) return
    let cancelled = false
    const invoke = window.electronAPI?.invoke
    if (!invoke) return
    void invoke('prefs:get-default-notes-style')
      .then((value) => {
        if (!cancelled && isNotesStyle(value)) {
          setFetchedDefaultStyle(value)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [controlledStyle, defaultStyle])

  const effectiveDefault = defaultStyle ?? fetchedDefaultStyle
  const currentOverride =
    uncontrolledOverride?.meetingId === notes.meetingId
      ? uncontrolledOverride.style
      : readStoredNotesStyle(notes.meetingId)
  const style: NotesStyle = controlledStyle ?? currentOverride ?? effectiveDefault

  const handleChange = (next: NotesStyle): void => {
    if (controlledStyle === undefined) {
      setUncontrolledOverride({ meetingId: notes.meetingId, style: next })
      writeStoredNotesStyle(notes.meetingId, next)
    }
    onStyleChange?.(next)
  }

  const overview = notes.overview?.text.trim()
  const minutes = buildChronologicalMinutes(notes, {
    keyTakeaways: t('ui.keyTakeaways'),
    decision: t('segment.decision'),
    actionItem: t('segment.action_item')
  })

  return (
    <>
      <div className={NOTES_COLUMN}>
        <label htmlFor="notes-style-select" className="sr-only">
          {t('ui.notesStyle')}
        </label>
        <select
          id="notes-style-select"
          value={style}
          onChange={(event) => handleChange(event.target.value as NotesStyle)}
          className="mb-2 rounded-lg border border-border bg-bg-card px-3 py-1.5 text-[12px] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
        >
          {NOTES_STYLE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(NOTES_STYLE_LABELS[option])}
            </option>
          ))}
        </select>
      </div>

      {style === 'full' ? (
        <NotesV2Document
          notes={notes}
          title={title}
          meetingSpan={meetingSpan}
          onSeek={onSeek}
          onWrite={onWrite}
        />
      ) : style === 'summary' ? (
        <>
          {overview ? (
            <section className={`${NOTES_COLUMN} border-t border-border pt-4`}>
              <h3 className="mb-2 text-[17px] font-semibold text-ink">{t('ui.summary')}</h3>
              <p className="text-[13px] text-ink leading-relaxed">{renderNoteMarkup(overview)}</p>
            </section>
          ) : null}
          <StyleSection heading={t('segment.decision')} items={notes.decisions} onSeek={onSeek} />
          <StyleSection
            heading={t('segment.action_item')}
            items={notes.nextSteps}
            onSeek={onSeek}
            showCheckbox
          />
          {!overview && notes.decisions.length === 0 && notes.nextSteps.length === 0 ? (
            <p className={`${NOTES_COLUMN} text-[13px] text-ink-muted`}>
              {t('ui.notesStyleEmpty')}
            </p>
          ) : null}
        </>
      ) : style === 'actions' ? (
        <StyleSection
          heading={t('segment.action_item')}
          items={notes.nextSteps}
          onSeek={onSeek}
          showCheckbox
        />
      ) : style === 'decisions' ? (
        <StyleSection heading={t('segment.decision')} items={notes.decisions} onSeek={onSeek} />
      ) : (
        <section className={`${NOTES_COLUMN} border-t border-border pt-4`}>
          <h3 className="mb-2 text-[17px] font-semibold text-ink">{t('ui.notesStyle.minutes')}</h3>
          {minutes.length === 0 ? (
            <p className="text-[13px] text-ink-muted">{t('ui.notesStyleEmpty')}</p>
          ) : (
            <ol className="space-y-2">
              {minutes.map((entry) => (
                <li key={entry.id} className="text-[13px] text-ink leading-relaxed">
                  {entry.startMs != null ? (
                    <button
                      type="button"
                      className="mr-1.5 font-mono text-[11.5px] text-ink-muted hover:underline"
                      onClick={() => onSeek(entry.startMs as number)}
                    >
                      {formatNotesClock(entry.startMs)}
                    </button>
                  ) : null}
                  <span className="mr-1.5 text-[11.5px] font-semibold text-ink-muted">
                    {entry.label}
                  </span>
                  {renderNoteMarkup(entry.item.text)}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </>
  )
}
