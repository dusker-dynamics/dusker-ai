export const sortItems = [
  { label: "A", sourceX: 94, binX: 310, color: "var(--scene-blue)" },
  { label: "B", sourceX: 134, binX: 366, color: "var(--scene-orange)" },
  { label: "C", sourceX: 174, binX: 422, color: "var(--foreground)" },
] as const;

export const sortLoopDuration = 8000;
const cycleDuration = 2400;
const home = { x: 230, y: 110 };
const shoulder = { x: 240, y: 242 };

function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function mix(from: number, to: number, value: number) {
  return from + (to - from) * ease(value);
}

// One clock drives the arm, fingers, attached ball, drop, and episode labels.
// The final 800ms replenishes the tray by fading, with the arm already at home.
export function getPickAndSortFrame(elapsed: number) {
  const time =
    ((elapsed % sortLoopDuration) + sortLoopDuration) % sortLoopDuration;
  const resetting = time >= cycleDuration * sortItems.length;
  const index = Math.min(
    Math.floor(time / cycleDuration),
    sortItems.length - 1,
  );
  const item = sortItems[index]!;
  const progress = resetting ? 1 : (time % cycleDuration) / cycleDuration;
  const refill = (time - cycleDuration * sortItems.length) / 800;
  let wrist = home;

  if (progress < 0.2) {
    wrist = {
      x: mix(home.x, item.sourceX, progress / 0.2),
      y: mix(home.y, 190, progress / 0.2),
    };
  } else if (progress < 0.3) {
    wrist = { x: item.sourceX, y: 190 };
  } else if (progress < 0.42) {
    wrist = { x: item.sourceX, y: mix(190, 100, (progress - 0.3) / 0.12) };
  } else if (progress < 0.62) {
    wrist = {
      x: mix(item.sourceX, item.binX, (progress - 0.42) / 0.2),
      y: 100,
    };
  } else if (progress < 0.72) {
    wrist = { x: item.binX, y: mix(100, 165, (progress - 0.62) / 0.1) };
  } else if (progress < 0.82) {
    wrist = { x: item.binX, y: 165 };
  } else {
    wrist = {
      x: mix(item.binX, home.x, (progress - 0.82) / 0.18),
      y: mix(165, home.y, (progress - 0.82) / 0.18),
    };
  }

  const dx = wrist.x - shoulder.x;
  const dy = wrist.y - shoulder.y;
  const distance = Math.hypot(dx, dy);
  const upperLength = 120;
  const lowerLength = 118;
  const cosine =
    (upperLength ** 2 + distance ** 2 - lowerLength ** 2) /
    (2 * upperLength * distance);
  const angle =
    Math.atan2(dy, dx) + Math.acos(Math.max(-1, Math.min(1, cosine)));
  const elbow = {
    x: shoulder.x + Math.cos(angle) * upperLength,
    y: shoulder.y + Math.sin(angle) * upperLength,
  };
  const carried = !resetting && progress >= 0.3 && progress < 0.72;
  const closing = ease((progress - 0.2) / 0.1);
  const opening = ease((progress - 0.72) / 0.06);
  const jaw = 15 - 7 * closing + 7 * opening;
  const phase =
    resetting || progress >= 0.82
      ? -1
      : progress < 0.2
        ? 0
        : progress < 0.3
          ? 1
          : progress < 0.72
            ? 2
            : 3;

  const balls = sortItems.map((entry, ballIndex) => {
    if (resetting) {
      return {
        tray: ease((refill - 0.5) * 2),
        bin: 1 - ease(refill * 2),
        falling: false,
        y: 237,
      };
    }
    if (ballIndex < index) return { tray: 0, bin: 1, falling: false, y: 237 };
    if (ballIndex > index || progress < 0.3)
      return { tray: 1, bin: 0, falling: false, y: 237 };
    if (carried) return { tray: 0, bin: 0, falling: false, y: 237 };
    const drop = Math.max(0, Math.min(1, (progress - 0.72) / 0.1));
    return { tray: 0, bin: 1, falling: drop < 1, y: 190 + 47 * drop ** 2 };
  });

  return {
    time,
    index,
    item,
    progress,
    resetting,
    wrist,
    shoulder,
    elbow,
    jaw,
    carried,
    phase,
    balls,
  };
}
