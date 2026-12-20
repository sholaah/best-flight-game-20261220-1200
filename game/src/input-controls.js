// input-controls.js — keyboard, mouse lean and wheel throttle, translated into
// one plain input object the flight model understands. No game logic lives here.

export function createInput(canvas) {
  const keys = new Set();
  const input = {
    bank: 0, pitch: 0, throttleDelta: 0, rain: false, scoop: false,
    pressed: [], mouseLean: 0,
  };
  const pressQueue = [];

  window.addEventListener("keydown", (event) => {
    const k = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) event.preventDefault();
    if (!keys.has(k)) pressQueue.push(k);
    keys.add(k);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseLean = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  });
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    input.throttleDelta += event.deltaY < 0 ? 0.6 : -0.6;
  }, { passive: false });
  canvas.addEventListener("mousedown", () => pressQueue.push("click"));

  // Called once per frame: fold held keys + mouse into the input object.
  input.poll = function pollInput() {
    let bank = 0, pitch = 0;
    if (keys.has("arrowleft") || keys.has("a")) bank -= 1;
    if (keys.has("arrowright") || keys.has("d")) bank += 1;
    if (keys.has("arrowup") || keys.has("w")) pitch += 1;
    if (keys.has("arrowdown") || keys.has("s")) pitch -= 1;
    if (bank === 0 && Math.abs(input.mouseLean) > 0.24) bank = input.mouseLean * 0.8;
    input.bank = Math.max(-1, Math.min(1, bank));
    input.pitch = pitch;
    if (keys.has("shift")) input.throttleDelta += 0.9;
    if (keys.has("control")) input.throttleDelta -= 0.9;
    input.rain = keys.has(" ");
    input.scoop = keys.has("f");
    input.pressed = pressQueue.splice(0, pressQueue.length);
    const delta = input.throttleDelta;
    input.throttleDelta = 0;
    return { ...input, throttleDelta: delta };
  };
  return input;
}
