// Keyboard (arrows / WASD) and mouse input, one frame of latency at most.
// The moth answers the same frame a key or the mouse moves.
export class InputState {
  constructor(canvas) {
    this.keys = new Set();
    this.mouseX = null;
    this.mouseY = null;
    this.mouseActive = false;
    this.anyKeyPressed = false;
    this.anyClick = false;

    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      this.keys.add(event.key.toLowerCase());
      this.anyKeyPressed = true;
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      this.mouseActive = true;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      this.mouseActive = true;
      this.anyClick = true;
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  // Direction from held keys, normalised. Returns {x, y} in [-1, 1].
  keyDirection() {
    let x = 0;
    let y = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) x += 1;
    if (this.keys.has('arrowup') || this.keys.has('w')) y -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) y += 1;
    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }
    return { x, y };
  }

  // Consume the "start / restart" gesture for this frame.
  consumeStartGesture() {
    const pressed = this.anyKeyPressed || this.anyClick;
    this.anyKeyPressed = false;
    this.anyClick = false;
    return pressed;
  }
}
