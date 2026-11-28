// Keyboard, mouse and touch input, kept apart from the game logic. Every
// control the game offers lives here: jump, duck, hide, pause, mute, restart.
export function makeInput(onAction) {
  const keys = new Set();
  const state = { jumpQueued: false, duckHeld: false };

  function action(name) {
    onAction(name);
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const code = event.code;
    keys.add(code);
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      event.preventDefault();
      state.jumpQueued = true;
      action('jump');
    }
    if (code === 'ArrowDown' || code === 'KeyS') {
      state.duckHeld = true;
      action('duck-start');
    }
    // v2: Shift or X dashes — a burst with brief invulnerability.
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') {
      event.preventDefault();
      action('dash');
    }
    if (code === 'KeyH') action('hide');
    if (code === 'KeyM') action('mute');
    if (code === 'KeyP') action('pause');
    if (code === 'KeyR') action('restart');
    if (code === 'Enter') action('confirm');
  }

  function onKeyUp(event) {
    keys.delete(event.code);
    if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      state.duckHeld = false;
      action('duck-end');
    }
  }

  function onPointerDown(event) {
    event.preventDefault();
    state.jumpQueued = true;
    action('jump');
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointerdown', onPointerDown);

  return {
    state,
    consumeJump() {
      const queued = state.jumpQueued;
      state.jumpQueued = false;
      return queued;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
