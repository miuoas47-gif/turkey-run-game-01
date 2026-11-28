// Keyboard, mouse and touch input. The game answers at once: keys are read
// on keydown (not on the next frame), and the canvas buttons let a mouse-only
// player jump, dash and hide too.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let pointer = null;

  function keyName(event) {
    return event.code || event.key;
  }

  function onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(keyName(event))) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(keyName(event));
    keys.add(keyName(event));
  }

  function onKeyUp(event) {
    keys.delete(keyName(event));
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function onPointerDown(event) {
    pointer = canvasPoint(event);
    pressed.add('Pointer');
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // True only on the frame the key went down; main.js drains these each tick.
    wasPressed(...names) {
      return names.some((name) => pressed.has(name));
    },
    isDown(...names) {
      return names.some((name) => keys.has(name));
    },
    pointerTap() {
      const tap = pointer;
      pointer = null;
      return tap;
    },
    drain() {
      pressed.clear();
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
