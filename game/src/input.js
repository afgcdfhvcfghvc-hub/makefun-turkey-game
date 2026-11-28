// Giblet's Great Escape — keyboard and mouse input.
// One job: turn raw events into game intents (jump, duck, start, restart).

export function createInput(canvas, hooks) {
  const keys = new Set();
  let duckHeld = false;

  function pressJump() { hooks.onJump(); }
  function pressStart() { hooks.onConfirm(); }

  function onKeyDown(e) {
    if (e.repeat) return;
    const k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
      e.preventDefault();
      keys.add('jump');
      pressJump();
    } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
      e.preventDefault();
      duckHeld = true;
      keys.add('duck');
      hooks.onDuck(true);
    } else if (k === 'Enter' || k === 'r' || k === 'R') {
      pressStart();
    } else if (k === 'm' || k === 'M') {
      hooks.onMute();
    } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
      keys.add('slow');
      hooks.onSlow(true);
    } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
      keys.add('fast');
      hooks.onFast(true);
    }
  }

  function onKeyUp(e) {
    const k = e.key;
    if (k === 'ArrowDown' || k === 's' || k === 'S') {
      duckHeld = false;
      keys.delete('duck');
      hooks.onDuck(false);
    } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
      keys.delete('slow');
      hooks.onSlow(false);
    } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
      keys.delete('fast');
      hooks.onFast(false);
    } else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
      keys.delete('jump');
    }
  }

  function onPointerDown(e) {
    e.preventDefault();
    hooks.onPointer(e.clientX, e.clientY);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    isDucking() { return duckHeld; },
    detach() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
