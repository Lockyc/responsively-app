import {app} from 'electron';
import fs from 'fs';
import path from 'path';
import log from '../logging';

export const SAVE_HISTORY_FILENAME = 'mcp-save-history.jsonl';

/**
 * Every device or suite an MCP save replaced, one JSON object per line, in
 * <userData>/mcp-save-history.jsonl, so any earlier version can be restored
 * (re-save it with save_device or save_suite, or in the Device Manager).
 */
export const recordReplacedVersion = (kind: 'device' | 'suite', previous: unknown) => {
  const file = path.join(app.getPath('userData'), SAVE_HISTORY_FILENAME);
  const entry = {replacedAt: new Date().toISOString(), kind, previous};
  try {
    fs.appendFileSync(file, `${JSON.stringify(entry)}\n`);
  } catch (error) {
    log.error('[mcp] Could not record the replaced version in the save history', error);
    throw new Error(
      `The save went through, but the version it replaced could not be written to ${file} (${
        error instanceof Error ? error.message : String(error)
      }). The replaced version was: ${JSON.stringify(previous)}`
    );
  }
};
