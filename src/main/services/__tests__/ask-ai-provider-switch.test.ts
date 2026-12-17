import { mkdtempSync, rmSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const testState = vi.hoisted(() => ({ userDataDir: '' }))

vi.mock('electron', () => ({
  app: {
    isPackaged: false,
    getPath: () => testState.userDataDir
  },
  safeStorage: {
    isEncryptionAvailable: () => false
  }
}))

vi.mock('../autodoc-log', () => ({
  logAutodocEvent: vi.fn(),
  logAutodocFailure: vi.fn()
}))

import { AskAiPassages } from '../ask-ai-passages'
import { initializeEncryption } from '../crypto'
import type { IndexedMeeting } from '../meeting-index'
import { OllamaEmbeddingProvider } from '../ollama-embedding'

const sampleMeeting: IndexedMeeting = {
  meetingId: 'm-1',
  signature: 'sig-1',
  title: 'Sprint Review',
  date: 1_700_000_000_000,
  dir: '/unused/m-1',
  sourceName: null,
  noteEntries: [
    {
      id: 'entry-1',
      category: 'decisions',
      title: 'Budget',
      topic: 'Q4',
      content: 'Approved 50k EUR budget for Q4 infrastructure.',
      owner: 'Gideon',
      deadline: '2026-12-31',
      sources: [{ startMs: 1000, endMs: 2000 }]
    }
  ],
  transcriptChunks: []
}

describe('Ask AI embedding index provider switch (Ollama ↔ Mistral)', () => {
  let tempDir: string

  beforeEach(async () => {
    tempDir = mkdtempSync(join(tmpdir(), 'autodoc-provider-switch-'))
    testState.userDataDir = tempDir
    await initializeEncryption(tempDir)
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('uses distinct cacheIdentity for Mistral vs Ollama and resets digest on invalidateAvailability', async () => {
    const provider = new OllamaEmbeddingProvider('http://127.0.0.1:11435', 'qwen3-embedding:0.6b')
    expect(provider.cacheIdentity).toBe('qwen3-embedding:0.6b:unknown')

    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              models: [{ name: 'qwen3-embedding:0.6b', digest: 'sha256:ollama-abc' }]
            }),
            { status: 200 }
          )
      )
    )
    await expect(provider.isAvailable()).resolves.toBe(true)
    expect(provider.cacheIdentity).toBe('qwen3-embedding:0.6b:sha256:ollama-abc')

    // Enabling Mistral mode immediately switches cacheIdentity to the Mistral embedding model.
    vi.stubEnv('MISTRAL_API_KEY', 'sk-test-mistral')
    expect(provider.cacheIdentity).toBe('mistral:mistral-embed')

    // Switching back to Ollama after invalidation clears the stale digest.
    vi.stubEnv('MISTRAL_API_KEY', '')
    provider.invalidateAvailability()
    expect(provider.cacheIdentity).toBe('qwen3-embedding:0.6b:unknown')
  })

  it('detects provider mismatch on startup (Ollama cache loaded in Mistral mode, and vice versa)', async () => {
    const cachePath = join(tempDir, 'ask-ai-passages.enc')

    // 1. Build cache with Ollama (3-dim vectors).
    const ollamaEmbed = vi.fn(async (texts: string[]) => texts.map(() => [1, 0, 0]))
    const ollamaProvider = new OllamaEmbeddingProvider(
      'http://127.0.0.1:11435',
      'qwen3-embedding:0.6b'
    )
    vi.spyOn(ollamaProvider, 'isAvailable').mockImplementation(async () => {
      ;(ollamaProvider as unknown as { modelDigest: string }).modelDigest = 'sha256:ollama-1'
      return true
    })
    vi.spyOn(ollamaProvider, 'embed').mockImplementation(ollamaEmbed)

    const ollamaPassages = new AskAiPassages(ollamaProvider, cachePath)
    await expect(ollamaPassages.prepare([sampleMeeting])).resolves.toBe('ready')
    expect(ollamaEmbed).toHaveBeenCalledTimes(1)

    // 2. Restart in Mistral mode — inspect() must reject the Ollama cache and require rebuild.
    vi.stubEnv('MISTRAL_API_KEY', 'sk-test-mistral')
    const mistralEmbed = vi.fn(async (texts: string[]) => texts.map(() => [0, 1, 0, 0]))
    const mistralProvider = new OllamaEmbeddingProvider(
      'http://127.0.0.1:11435',
      'qwen3-embedding:0.6b'
    )
    vi.spyOn(mistralProvider, 'isAvailable').mockResolvedValue(true)
    vi.spyOn(mistralProvider, 'embed').mockImplementation(mistralEmbed)

    const mistralPassages = new AskAiPassages(mistralProvider, cachePath)
    const inspectInMistral = await mistralPassages.inspect([sampleMeeting])
    expect(inspectInMistral.completed).toBe(0)
    expect(inspectInMistral.total).toBeGreaterThan(0)

    await expect(mistralPassages.prepare([sampleMeeting])).resolves.toBe('ready')
    expect(mistralEmbed).toHaveBeenCalledTimes(1)

    // 3. Restart back in Ollama mode — inspect() must reject the Mistral cache and require rebuild.
    vi.stubEnv('MISTRAL_API_KEY', '')
    const ollamaProvider2 = new OllamaEmbeddingProvider(
      'http://127.0.0.1:11435',
      'qwen3-embedding:0.6b'
    )
    const ollamaPassages2 = new AskAiPassages(ollamaProvider2, cachePath)
    const inspectBackInOllama = await ollamaPassages2.inspect([sampleMeeting])
    expect(inspectBackInOllama.completed).toBe(0)
    expect(inspectBackInOllama.total).toBeGreaterThan(0)
  })

  it('clears in-memory vectors on runtime invalidateForProviderChange()', async () => {
    const cachePath = join(tempDir, 'runtime-switch.enc')
    const embed = vi.fn(async (texts: string[]) => texts.map(() => [1, 0, 0]))
    const provider = new OllamaEmbeddingProvider('http://127.0.0.1:11435', 'qwen3-embedding:0.6b')
    vi.spyOn(provider, 'isAvailable').mockResolvedValue(true)
    vi.spyOn(provider, 'embed').mockImplementation(embed)

    const passages = new AskAiPassages(provider, cachePath)
    await passages.prepare([sampleMeeting])
    expect(embed).toHaveBeenCalledTimes(1)

    // Runtime switch to Mistral invalidates vectors and forces re-embedding.
    vi.stubEnv('MISTRAL_API_KEY', 'sk-test-mistral')
    provider.invalidateAvailability()
    passages.invalidateForProviderChange()

    const inspected = await passages.inspect([sampleMeeting])
    expect(inspected.completed).toBe(0)
    await passages.prepare([sampleMeeting])
    expect(embed).toHaveBeenCalledTimes(2)
  })
})
