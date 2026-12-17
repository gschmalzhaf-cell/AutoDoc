import { describe, expect, it } from 'vitest'
import { DEFAULT_OLLAMA_MODEL, LOW_SPEC_MAC_OLLAMA_MODEL } from '../../../shared/constants'
import { askAiAvailabilityOverride, isAskAiAvailable } from '../ask-ai-availability'
import type { OllamaAccelerator } from '../ollama-accelerator'

describe('isAskAiAvailable', () => {
  const cases: Array<
    [string, string, OllamaAccelerator, boolean | undefined, boolean | undefined, boolean]
  > = [
    ['Mac Qwen on Metal', DEFAULT_OLLAMA_MODEL, 'metal', undefined, undefined, true],
    ['Mac llama3.2:3b (8 GB)', LOW_SPEC_MAC_OLLAMA_MODEL, 'metal', undefined, undefined, false],
    ['Windows Qwen on CUDA', DEFAULT_OLLAMA_MODEL, 'cuda', undefined, undefined, true],
    [
      'Windows llama3.2:3b on CUDA (8 GB)',
      LOW_SPEC_MAC_OLLAMA_MODEL,
      'cuda',
      undefined,
      undefined,
      false
    ],
    ['Windows Qwen on CPU', DEFAULT_OLLAMA_MODEL, 'cpu', undefined, undefined, false],
    ['Windows Qwen on Vulkan', DEFAULT_OLLAMA_MODEL, 'vulkan', undefined, undefined, true],
    ['override 0 on a capable machine', DEFAULT_OLLAMA_MODEL, 'cuda', false, undefined, false],
    ['override 1 on CPU', LOW_SPEC_MAC_OLLAMA_MODEL, 'cpu', true, undefined, true],
    ['Mistral mode on Windows CPU-only', DEFAULT_OLLAMA_MODEL, 'cpu', undefined, true, true],
    [
      'Mistral mode on low-spec Mac small model',
      LOW_SPEC_MAC_OLLAMA_MODEL,
      'cpu',
      undefined,
      true,
      true
    ],
    ['override 0 beats Mistral mode', DEFAULT_OLLAMA_MODEL, 'cpu', false, true, false]
  ]
  it.each(cases)('%s', (_name, profileModel, accelerator, override, mistralMode, expected) => {
    expect(isAskAiAvailable({ profileModel, accelerator, override, mistralMode })).toBe(expected)
  })
})

describe('askAiAvailabilityOverride', () => {
  it('only 0 and 1 override the rule', () => {
    expect(askAiAvailabilityOverride({ AUTODOC_ASK_AI_AVAILABLE: '0' })).toBe(false)
    expect(askAiAvailabilityOverride({ AUTODOC_ASK_AI_AVAILABLE: '1' })).toBe(true)
    expect(askAiAvailabilityOverride({ AUTODOC_ASK_AI_AVAILABLE: 'yes' })).toBeNull()
    expect(askAiAvailabilityOverride({})).toBeNull()
  })
})
