import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockStore = new Map<string, unknown>()
let encryptionAvailable = true
const encryptString = vi.fn((value: string) => Buffer.from(`enc:${value}`, 'utf8'))
const decryptString = vi.fn((buffer: Buffer) => {
  const text = buffer.toString('utf8')
  if (!text.startsWith('enc:')) throw new Error('corrupt ciphertext')
  return text.slice(4)
})

vi.mock('electron', () => ({
  app: {
    getLocale: () => 'de-DE',
    setLoginItemSettings: vi.fn(),
    getVersion: () => '1.0.0'
  },
  safeStorage: {
    isEncryptionAvailable: () => encryptionAvailable,
    encryptString: (value: string) => encryptString(value),
    decryptString: (buffer: Buffer) => decryptString(buffer)
  }
}))

vi.mock('electron-store', () => ({
  default: class {
    constructor(options?: { defaults?: Record<string, unknown> }) {
      if (options?.defaults) {
        for (const [k, v] of Object.entries(options.defaults)) {
          if (!mockStore.has(k)) mockStore.set(k, v)
        }
      }
    }
    get(key: string, fallback?: unknown) {
      return mockStore.has(key) ? mockStore.get(key) : fallback
    }
    set(key: string, value: unknown) {
      mockStore.set(key, value)
    }
    delete(key: string) {
      mockStore.delete(key)
    }
    has(key: string) {
      return mockStore.has(key)
    }
  }
}))

import {
  PrefsStore,
  getDefaultNotesStyle,
  normalizeNotesStyle,
  setDefaultNotesStyle
} from '../prefs-store'

beforeEach(() => {
  mockStore.clear()
  encryptionAvailable = true
  encryptString.mockClear()
  decryptString.mockClear()
})

describe('PrefsStore Mistral API key encryption', () => {
  it('stores newly saved keys encrypted via safeStorage and omits plaintext', () => {
    const prefs = new PrefsStore()
    prefs.setMistralApiKey('sk-mistral-secret')

    expect(encryptString).toHaveBeenCalledWith('sk-mistral-secret')
    expect(mockStore.has('mistralApiKey')).toBe(false)
    expect(typeof mockStore.get('mistralApiKeyEncrypted')).toBe('string')
    expect(mockStore.get('mistralApiKeyEncrypted')).not.toBe('sk-mistral-secret')
    expect(prefs.getMistralApiKey()).toBe('sk-mistral-secret')
  })

  it('transparently migrates legacy plaintext keys to encrypted storage on read', () => {
    mockStore.set('mistralApiKey', 'sk-legacy-plain')
    const prefs = new PrefsStore()

    expect(prefs.getMistralApiKey()).toBe('sk-legacy-plain')
    expect(encryptString).toHaveBeenCalledWith('sk-legacy-plain')
    expect(mockStore.has('mistralApiKey')).toBe(false)
    expect(mockStore.has('mistralApiKeyEncrypted')).toBe(true)

    // Subsequent reads decrypt from the encrypted field.
    expect(prefs.getMistralApiKey()).toBe('sk-legacy-plain')
    expect(decryptString).toHaveBeenCalledTimes(1)
  })

  it('falls back to plaintext when safeStorage encryption is unavailable', () => {
    encryptionAvailable = false
    const prefs = new PrefsStore()
    prefs.setMistralApiKey('sk-headless-linux')

    expect(encryptString).not.toHaveBeenCalled()
    expect(mockStore.get('mistralApiKey')).toBe('sk-headless-linux')
    expect(mockStore.has('mistralApiKeyEncrypted')).toBe(false)
    expect(prefs.getMistralApiKey()).toBe('sk-headless-linux')
  })

  it('returns empty string if an encrypted key cannot be decrypted', () => {
    mockStore.set('mistralApiKeyEncrypted', Buffer.from('not-valid', 'utf8').toString('base64'))
    const prefs = new PrefsStore()

    expect(prefs.getMistralApiKey()).toBe('')
  })

  it('returns empty string for encrypted key when safeStorage is unavailable', () => {
    const prefs = new PrefsStore()
    prefs.setMistralApiKey('sk-encrypted-only')
    encryptionAvailable = false

    expect(prefs.getMistralApiKey()).toBe('')
  })

  it('clears both encrypted and legacy plaintext fields on clearMistralApiKey', () => {
    mockStore.set('mistralApiKey', 'sk-legacy')
    mockStore.set('mistralApiKeyEncrypted', 'enc-blob')
    const prefs = new PrefsStore()

    prefs.clearMistralApiKey()

    expect(mockStore.has('mistralApiKey')).toBe(false)
    expect(mockStore.has('mistralApiKeyEncrypted')).toBe(false)
    expect(prefs.getMistralApiKey()).toBe('')
  })
})

describe('defaultNotesStyle preferences', () => {
  it('defaults to full and validates supported styles', () => {
    const prefs = new PrefsStore()
    expect(prefs.getDefaultNotesStyle()).toBe('full')
    expect(getDefaultNotesStyle()).toBe('full')

    prefs.setDefaultNotesStyle('minutes')
    expect(prefs.getDefaultNotesStyle()).toBe('minutes')
    expect(getDefaultNotesStyle()).toBe('minutes')

    setDefaultNotesStyle('decisions')
    expect(prefs.getDefaultNotesStyle()).toBe('decisions')
    expect(getDefaultNotesStyle()).toBe('decisions')

    prefs.setDefaultNotesStyle('invalid-style')
    expect(prefs.getDefaultNotesStyle()).toBe('full')
    expect(normalizeNotesStyle(null)).toBe('full')
    expect(normalizeNotesStyle('actions')).toBe('actions')
    expect(normalizeNotesStyle('summary')).toBe('summary')
  })
})
