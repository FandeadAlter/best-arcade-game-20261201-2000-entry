// VOID HARVEST — keyboard and mouse input. The ship answers both: arrow keys or
// WASD steer it, the mouse drags it by easing toward the pointer, Space or a click
// fires the pulse. Keys are tracked as a held set so diagonal movement just works.
export function createInput(canvas) {
  const keys = new Set();
  const pointer = { x: null, y: null, active: false };
  const pressed = new Set(); // edge-triggered keys, consumed by the game loop
  const clicked = { at: null }; // edge-triggered click, consumed by the game loop

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
  };

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    const action = KEYMAP[event.code];
    if (action) keys.add(action);
    if (event.code === 'Space') keys.add('pulse');
    if (!event.repeat) pressed.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    const action = KEYMAP[event.code];
    if (action) keys.delete(action);
    if (event.code === 'Space') keys.delete('pulse');
  });

  function trackPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    pointer.x = (event.clientX - rect.left) * scaleX;
    pointer.y = (event.clientY - rect.top) * scaleY;
    pointer.active = true;
  }
  canvas.addEventListener('pointermove', trackPointer);
  canvas.addEventListener('pointerdown', (event) => {
    trackPointer(event);
    clicked.at = { x: pointer.x, y: pointer.y };
  });
  // Losing the window clears held keys so the ship never sticks.
  window.addEventListener('blur', () => keys.clear());

  return {
    keys,
    pointer,
    // True once for the frame the key went down; the game loop drains it.
    wasPressed(code) {
      if (!pressed.has(code)) return false;
      pressed.delete(code);
      return true;
    },
    // True once for the frame the canvas was clicked; the game loop drains it.
    takeClick() {
      const at = clicked.at;
      clicked.at = null;
      return at;
    },
  };
}
