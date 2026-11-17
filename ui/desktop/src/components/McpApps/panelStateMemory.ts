/**
 * panelStateMemory — per-session display-mode memory for MCP App panels.
 *
 * Host-owned state (MCP Apps spec: the host has final say over display mode).
 * Persisted per (session, panel) in localStorage so that switching back to a
 * conversation restores each panel the way the user last left it, instead of
 * replaying every historical panel into a fresh state.
 *
 * Ownership rules (see useDisplayMode):
 *   - only USER-initiated host-side changes are saved (chrome buttons, Esc,
 *     PiP return); the app's on-load `ui/request-display-mode` preference is
 *     honored for fresh opens but never persisted — otherwise replaying an
 *     untouched history would re-trigger fullscreen for every panel.
 *   - replay mounts read the table; missing entry => 'inline'.
 */
import type { GooseDisplayMode } from './types';

const STORAGE_KEY = 'rimuse.mcpPanelState.v1';

interface PanelRecord {
  mode: GooseDisplayMode;
  updatedAt: number;
}

type SessionTable = Record<string, PanelRecord>;

function readAll(): Record<string, SessionTable> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, SessionTable>;
    }
    return {};
  } catch {
    // private mode / quota / corrupt JSON — memory degrades to "no memory"
    return {};
  }
}

function writeAll(all: Record<string, SessionTable>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // quota exceeded — best effort only
  }
}

/** Last user-chosen display mode for this panel in this session, or null. */
export function loadPanelMode(
  sessionId: string | null | undefined,
  panelKey: string
): GooseDisplayMode | null {
  if (!sessionId) return null;
  const record = readAll()[sessionId]?.[panelKey];
  return record?.mode ?? null;
}

/** Persist a user-chosen display mode (host-side changes only). */
export function savePanelMode(
  sessionId: string | null | undefined,
  panelKey: string,
  mode: GooseDisplayMode
): void {
  if (!sessionId) return;
  const all = readAll();
  const table = all[sessionId] ?? {};
  table[panelKey] = { mode, updatedAt: Date.now() };
  all[sessionId] = table;
  writeAll(all);
}
