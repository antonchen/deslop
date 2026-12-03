#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROMPTS_DIR = path.join(PLUGIN_ROOT, 'prompts');
const MAX_TRACKED_KEYS = 200;

function resolveStatePath() {
  const dir =
    process.env.PLUGIN_DATA?.trim() ||
    process.env.CLAUDE_PLUGIN_DATA?.trim() ||
    path.join(os.homedir(), '.config', 'deslop');
  return path.join(dir, 'state.json');
}

function readState(statePath) {
  try {
    const raw = fs.readFileSync(statePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      defaultMode: parsed.defaultMode === 'off' ? 'off' : 'on',
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      subagentInitTurns:
        parsed.subagentInitTurns && typeof parsed.subagentInitTurns === 'object'
          ? parsed.subagentInitTurns
          : {},
    };
  } catch {
    return { defaultMode: 'on', sessions: {}, subagentInitTurns: {} };
  }
}

function trimMap(obj) {
  const keys = Object.keys(obj);
  if (keys.length <= MAX_TRACKED_KEYS) return obj;
  const keep = keys.slice(keys.length - MAX_TRACKED_KEYS);
  return Object.fromEntries(keep.map((k) => [k, obj[k]]));
}

function writeState(statePath, state) {
  const clean = {
    defaultMode: state.defaultMode === 'off' ? 'off' : 'on',
    sessions: trimMap(state.sessions),
    subagentInitTurns: trimMap(state.subagentInitTurns),
  };
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  const tmp = `${statePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(clean, null, 2) + '\n');
  fs.renameSync(tmp, statePath);
}

function readPrompt(filename) {
  return fs.readFileSync(path.join(PROMPTS_DIR, filename), 'utf8').trim();
}

function emitJson(payload) {
  fs.writeSync(1, JSON.stringify(payload) + '\n');
}

function parseSlashCommand(promptText) {
  const trimmed = String(promptText || '').trim();
  const match = trimmed.match(/^[/@$]deslop(?::deslop)?(?:\s+(.*))?$/i);
  if (!match) return null;
  const args = (match[1] || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (args.length === 0 || args[0] === 'status') return { action: 'status' };
  if (args[0] === 'on' && args.length === 1) return { action: 'on' };
  if (args[0] === 'off' && args.length === 1) return { action: 'off' };
  if (args[0] === 'default' && (args[1] === 'on' || args[1] === 'off') && args.length === 2) {
    return { action: 'default', mode: args[1] };
  }
  return { action: 'help' };
}

export function handleEvent(event, statePath = resolveStatePath()) {
  const eventName = event?.hook_event_name;
  const sessionId = typeof event?.session_id === 'string' && event.session_id ? event.session_id : '_global';
  const state = readState(statePath);
  const activeMode = state.sessions[sessionId] ?? state.defaultMode;

  if (eventName === 'SessionStart') {
    if (activeMode === 'off') return { continue: true };
    return {
      continue: true,
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext: `<deslop-prose-spec>\n${readPrompt('session.md')}\n</deslop-prose-spec>`,
      },
    };
  }

  if (eventName === 'SubagentStart') {
    if (activeMode === 'off') return { continue: true };
    if (typeof event.agent_id === 'string' && event.agent_id && typeof event.turn_id === 'string' && event.turn_id) {
      state.subagentInitTurns[`${sessionId}:${event.agent_id}`] = event.turn_id;
      try {
        writeState(statePath, state);
      } catch {
        // Best-effort state persistence
      }
    }
    return {
      continue: true,
      hookSpecificOutput: {
        hookEventName: 'SubagentStart',
        additionalContext: `<deslop-subagent-prose>\n${readPrompt('subagent.md')}\n</deslop-subagent-prose>`,
      },
    };
  }

  if (eventName === 'UserPromptSubmit') {
    const cmd = parseSlashCommand(event.prompt);
    if (cmd) {
      if (cmd.action === 'on') {
        state.sessions[sessionId] = 'on';
        writeState(statePath, state);
        return {
          continue: true,
          hookSpecificOutput: {
            hookEventName: 'UserPromptSubmit',
            additionalContext: `<deslop-prose-spec>\nDESLOP MODE ON for this session. Confirm in one short sentence.\n\n${readPrompt('session.md')}\n</deslop-prose-spec>`,
          },
        };
      }
      if (cmd.action === 'off') {
        state.sessions[sessionId] = 'off';
        writeState(statePath, state);
        return {
          continue: true,
          hookSpecificOutput: {
            hookEventName: 'UserPromptSubmit',
            additionalContext:
              '<deslop-status>\nDESLOP MODE OFF for this session (default remains ' +
              state.defaultMode +
              '). Confirm in one short sentence.\n</deslop-status>',
          },
        };
      }
      if (cmd.action === 'default') {
        state.defaultMode = cmd.mode;
        state.sessions[sessionId] = cmd.mode;
        writeState(statePath, state);
        const extra = cmd.mode === 'on' ? `\n\n${readPrompt('session.md')}` : '';
        return {
          continue: true,
          hookSpecificOutput: {
            hookEventName: 'UserPromptSubmit',
            additionalContext: `<deslop-status>\nDESLOP DEFAULT SET TO ${cmd.mode.toUpperCase()} (and applied to this session). Confirm in one short sentence.${extra}\n</deslop-status>`,
          },
        };
      }
      if (cmd.action === 'status') {
        return {
          continue: true,
          hookSpecificOutput: {
            hookEventName: 'UserPromptSubmit',
            additionalContext: `<deslop-status>\nDESLOP STATUS — current session: ${activeMode.toUpperCase()}, global default: ${state.defaultMode.toUpperCase()}. Report this status to the user in one short sentence.\n</deslop-status>`,
          },
        };
      }
      return {
        continue: true,
        hookSpecificOutput: {
          hookEventName: 'UserPromptSubmit',
          additionalContext:
            '<deslop-status>\nUnknown /deslop argument. Supported commands: `/deslop`, `/deslop on`, `/deslop off`, `/deslop default on|off`. Tell the user in one short sentence.\n</deslop-status>',
        },
      };
    }

    if (activeMode === 'off') return { continue: true };

    if (typeof event.agent_id === 'string' && event.agent_id && typeof event.turn_id === 'string' && event.turn_id) {
      const childKey = `${sessionId}:${event.agent_id}`;
      if (state.subagentInitTurns[childKey] === event.turn_id) {
        delete state.subagentInitTurns[childKey];
        try {
          writeState(statePath, state);
        } catch {
          // Best-effort cleanup
        }
        return { continue: true };
      }
    }

    return {
      continue: true,
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: `<deslop-turn>\n${readPrompt('turn.md')}\n</deslop-turn>`,
      },
    };
  }

  return { continue: true };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let raw = '';
  let finished = false;

  const done = () => {
    if (finished) return;
    finished = true;
    try {
      const cleaned = raw.replace(/^\uFEFF/, '').trim();
      const event = cleaned ? JSON.parse(cleaned) : {};
      emitJson(handleEvent(event));
    } catch {
      emitJson({ continue: true });
    }
    process.exit(0);
  };

  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    raw += chunk;
  });
  process.stdin.on('end', done);
  process.stdin.on('error', done);
  setTimeout(done, 1000);
}
