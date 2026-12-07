// dialogue.js — the dialogue bar: show a line with a typewriter effect,
// advance it, and hide it. The narrator and the gull both speak through it.

export function showDialogue(state, speaker, line) {
  state.dialogue = { speaker, line, visible: true, shownChars: 0 };
}

export function hideDialogue(state) {
  state.dialogue.visible = false;
  state.dialogue.shownChars = 0;
}

// Advance the typewriter by dt seconds; returns true when the line is full.
export function advanceDialogue(state, dt) {
  const d = state.dialogue;
  if (!d.visible) return true;
  const charsPerSecond = 55;
  d.shownChars = Math.min(d.line.length, d.shownChars + charsPerSecond * dt);
  return d.shownChars >= d.line.length;
}

export function dialogueIsComplete(state) {
  const d = state.dialogue;
  return !d.visible || d.shownChars >= d.line.length;
}

export function completeDialogueInstantly(state) {
  state.dialogue.shownChars = state.dialogue.line.length;
}

export function visibleDialogueText(state) {
  const d = state.dialogue;
  if (!d.visible) return '';
  return d.line.slice(0, Math.floor(d.shownChars));
}
