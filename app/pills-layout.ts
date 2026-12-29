// Shared by the CSS fallback and the PixiJS canvas, so swapping one for the other causes no jump.

export type PillColor = { light: string; base: string; shade: string };

// The brand green (#b8f28b) is left out on purpose: it belongs to the WhatsApp button.
export const pillColors = {
  coral: { light: "#ffc2b3", base: "#ff7f66", shade: "#d9482e" },
  yellow: { light: "#fff0a8", base: "#ffd035", shade: "#e09a00" },
  blue: { light: "#c4e0ff", base: "#6fb1ff", shade: "#2f74d0" },
  pink: { light: "#ffd6ea", base: "#ff94c6", shade: "#d9559a" },
  lilac: { light: "#e3d6ff", base: "#b493ff", shade: "#7a52d6" },
} satisfies Record<string, PillColor>;

export type Pill = {
  /** Center, in percent of the container. */
  x: number;
  y: number;
  /** Size in pixels. */
  length: number;
  thickness: number;
  /** Rotation in degrees. */
  angle: number;
  /** 0 = far away (pale, thin, slow), 1 = close (saturated, thick, reacts more). */
  depth: number;
  color: keyof typeof pillColors;
};

export type PillLayout = { compact: Pill[]; wide: Pill[] };

/** Viewport width from which the `wide` layout is used. Matches Tailwind's `lg`. */
export const wideLayoutMinWidth = 1024;

export const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function mixWithWhite(hex: string, amount: number) {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16);
    return Math.round(value + (255 - value) * amount)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

// Distance is shown with paler colors, not opacity, because the black side would show through.
const finishes = [
  { minDepth: 0.7, extrusion: 9, paleness: 0 },
  { minDepth: 0.4, extrusion: 6, paleness: 0.2 },
  { minDepth: 0, extrusion: 4, paleness: 0.42 },
];

/** Color and thickness (in pixels) of a pill at its depth. */
export function getPillFinish(pill: Pill): { color: PillColor; extrusion: number } {
  const { extrusion, paleness } = finishes.find(({ minDepth }) => pill.depth >= minDepth) ?? finishes[2];
  const { light, base, shade } = pillColors[pill.color];
  return {
    extrusion,
    color: {
      light: mixWithWhite(light, paleness),
      base: mixWithWhite(base, paleness),
      shade: mixWithWhite(shade, paleness),
    },
  };
}

/** Converts a screen-space offset into the local space of something rotated by `angle` radians. */
export function getExtrusionOffset(angle: number, offset: { x: number; y: number }) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: offset.x * cos + offset.y * sin, y: offset.y * cos - offset.x * sin };
}

// Pills sit in the empty bands around the hero text, never on top of it.
export const heroPills: PillLayout = {
  compact: [
    { x: 87, y: 2.8, length: 88, thickness: 36, angle: -22, depth: 0.9, color: "coral" },
    { x: 7, y: 2.2, length: 64, thickness: 26, angle: 16, depth: 0.5, color: "blue" },
    { x: 50, y: 1.8, length: 46, thickness: 20, angle: -12, depth: 0.2, color: "yellow" },
    { x: 100, y: 73, length: 90, thickness: 36, angle: -60, depth: 0.7, color: "pink" },
    { x: 0, y: 82, length: 80, thickness: 34, angle: 55, depth: 0.8, color: "yellow" },
    { x: 48, y: 97.5, length: 70, thickness: 28, angle: -12, depth: 0.5, color: "lilac" },
    { x: 84, y: 97, length: 88, thickness: 36, angle: 18, depth: 0.9, color: "blue" },
  ],
  wide: [
    { x: 4, y: 8, length: 130, thickness: 50, angle: -24, depth: 0.95, color: "coral" },
    { x: 24, y: 5, length: 84, thickness: 34, angle: 14, depth: 0.5, color: "blue" },
    { x: 46, y: 7, length: 110, thickness: 42, angle: -16, depth: 0.8, color: "yellow" },
    { x: 68, y: 5.5, length: 70, thickness: 28, angle: 20, depth: 0.2, color: "lilac" },
    { x: 93, y: 12, length: 150, thickness: 58, angle: 32, depth: 1, color: "pink" },
    { x: 97, y: 50, length: 110, thickness: 44, angle: -52, depth: 0.6, color: "blue" },
    { x: 52.6, y: 38, length: 54, thickness: 22, angle: 70, depth: 0.15, color: "coral" },
    { x: 6, y: 93, length: 100, thickness: 40, angle: 18, depth: 0.6, color: "lilac" },
    { x: 29, y: 95, length: 140, thickness: 54, angle: -12, depth: 0.95, color: "pink" },
    { x: 53, y: 92, length: 80, thickness: 32, angle: 28, depth: 0.3, color: "blue" },
    { x: 79, y: 94, length: 150, thickness: 56, angle: 14, depth: 1, color: "yellow" },
    { x: 97, y: 87, length: 90, thickness: 36, angle: -28, depth: 0.45, color: "coral" },
  ],
};

// Only a few quiet pills, tucked behind the corners of the contact card.
export const contactPills: PillLayout = {
  compact: [
    { x: 92, y: 9, length: 92, thickness: 36, angle: 24, depth: 0.8, color: "lilac" },
    { x: 8, y: 92, length: 92, thickness: 36, angle: 20, depth: 0.8, color: "coral" },
  ],
  wide: [
    { x: 7, y: 17, length: 130, thickness: 50, angle: -32, depth: 0.9, color: "yellow" },
    { x: 86, y: 12, length: 84, thickness: 34, angle: 16, depth: 0.4, color: "blue" },
    { x: 94, y: 82, length: 140, thickness: 54, angle: -28, depth: 0.95, color: "pink" },
    { x: 14, y: 91, length: 80, thickness: 32, angle: 18, depth: 0.4, color: "lilac" },
  ],
};
