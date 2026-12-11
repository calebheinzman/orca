import { describe, expect, it } from 'vitest'
import type { AgentStatusIpcPayload } from '../../../../shared/agent-status/contracts/agent-status-ipc-payload'
import { isClaudeDialogHoldingPane } from './claude-open-dialog-hold'

const NOW = 1_800_000_000_000
const DIALOG = ['❯ 1. Patch the caller', '  2. Fix the helper', 'Enter to select · Esc to cancel']
const COMPOSER = ['─'.repeat(40), '❯ ', '─'.repeat(40)]

function hold(minutesOld: number, lines: readonly string[] | null): boolean {
  const row: AgentStatusIpcPayload = {
    paneKey: 'tab:leaf',
    connectionId: null,
    agentType: 'claude',
    state: 'waiting',
    prompt: '',
    receivedAt: NOW - minutesOld * 60_000
  }
  return isClaudeDialogHoldingPane({
    row,
    respawnedAt: undefined,
    readScreenLines: () => lines,
    now: NOW
  })
}

describe('isClaudeDialogHoldingPane', () => {
  it('holds while the screen shows the dialog, however long it has been open', () => {
    expect(hold(1, DIALOG)).toBe(true)
    expect(hold(11, DIALOG)).toBe(true)
    expect(hold(24 * 60, DIALOG)).toBe(true)
    expect(hold(1, COMPOSER)).toBe(false)
  })

  it('caps the hold on the hook row alone when the screen cannot be read', () => {
    expect(hold(1, null)).toBe(true)
    expect(hold(11, null)).toBe(false)
  })
})
