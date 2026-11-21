import createSky, { meta } from "@/components/cloud-sea";

export type SkyWorkerMessage =
  | {
      type: "init";
      canvas: OffscreenCanvas;
      width: number;
      playing: boolean;
      fps: number;
    }
  | { type: "resize"; width: number }
  | { type: "playback"; playing: boolean; fps: number };

const scope = globalThis as unknown as {
  onmessage: (event: MessageEvent<SkyWorkerMessage>) => void;
  postMessage: (message: { type: "ready" }) => void;
};

let canvas: OffscreenCanvas;
let context: OffscreenCanvasRenderingContext2D;
let atlas: OffscreenCanvas;
let cell = 1;
let tile = 1;
let playing = false;
let fps = 10;
let time = 0;
let frame: ReturnType<typeof createSky>;
let timer: ReturnType<typeof setTimeout> | undefined;
const colors = new Uint8Array(meta.cols * meta.rows);
const dots = " ·•●";

// Cache the tiny glyph/color combinations, then copy tiles instead of shaping
// thousands of characters on every frame. All work stays off the main thread.
function resize(width: number) {
  canvas.width = Math.max(meta.cols, Math.round(width));
  canvas.height = Math.round((canvas.width * meta.rows) / meta.cols);
  cell = canvas.width / meta.cols;
  tile = Math.ceil(cell);
  atlas = new OffscreenCanvas(
    tile * 16,
    tile * Math.ceil((meta.palette.length * 4) / 16),
  );
  const ink = atlas.getContext("2d")!;
  ink.font = `${cell / 0.6}px monospace`;
  ink.textAlign = "center";
  ink.textBaseline = "middle";
  meta.palette.forEach((color, colorIndex) => {
    ink.fillStyle = color;
    for (let glyph = 1; glyph < dots.length; glyph++) {
      const slot = colorIndex * 4 + glyph;
      const x = (slot % 16) * tile;
      const y = Math.floor(slot / 16) * tile;
      ink.save();
      ink.beginPath();
      ink.rect(x, y, tile, tile);
      ink.clip();
      ink.fillText(dots[glyph]!, x + tile / 2, y + tile / 2);
      ink.restore();
    }
  });
}

function draw() {
  const text = frame(time, { color: colors, paper: false }).replaceAll(
    "\n",
    "",
  );
  context.fillStyle = meta.ground;
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let index = 0; index < text.length; index++) {
    const glyph = dots.indexOf(text[index]!);
    if (glyph <= 0) continue;
    const slot = colors[index]! * 4 + glyph;
    const column = index % meta.cols;
    const row = Math.floor(index / meta.cols);
    const x = Math.round(column * cell);
    const y = Math.round(row * cell);
    context.drawImage(
      atlas,
      (slot % 16) * tile,
      Math.floor(slot / 16) * tile,
      tile,
      tile,
      x,
      y,
      Math.round((column + 1) * cell) - x,
      Math.round((row + 1) * cell) - y,
    );
  }
}

function schedule() {
  clearTimeout(timer);
  if (!playing) return;
  timer = setTimeout(() => {
    const started = performance.now();
    time += 1 / fps;
    draw();
    if (playing)
      timer = setTimeout(
        tick,
        Math.max(0, 1000 / fps - (performance.now() - started)),
      );
  }, 1000 / fps);
}

function tick() {
  if (!playing) return;
  const started = performance.now();
  time += 1 / fps;
  draw();
  timer = setTimeout(
    tick,
    Math.max(0, 1000 / fps - (performance.now() - started)),
  );
}

scope.onmessage = ({ data }) => {
  if (data.type === "init") {
    canvas = data.canvas;
    context = canvas.getContext("2d", { alpha: false })!;
    frame = createSky();
    fps = data.fps;
    playing = data.playing;
    resize(data.width);
    draw();
    scope.postMessage({ type: "ready" });
    schedule();
  } else if (data.type === "resize") {
    resize(data.width);
    draw();
  } else {
    playing = data.playing;
    fps = data.fps;
    schedule();
  }
};
