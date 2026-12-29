import { pillColors } from "./pills-layout";

// One scene per service, as plain data. `service-stage-fallback.tsx` draws it as SVG and
// `service-stage-canvas.tsx` with PixiJS, so both always show the same picture.

export const stageWidth = 480;
export const stageHeight = 360;

export type Shape = {
  /** Fill color. Omit for outlines and lines. */
  fill?: string;
  /** Outline width. 0 removes the outline. Defaults to 2.5. */
  stroke?: number;
  strokeColor?: string;
  /** Part of the silhouette that casts the black 3D side. */
  solid?: boolean;
} & (
  | { kind: "rect"; x: number; y: number; width: number; height: number; radius?: number }
  | { kind: "circle"; x: number; y: number; radius: number }
  /** Flat list of x, y pairs. */
  | { kind: "path"; points: number[]; closed?: boolean }
);

export type Motion =
  /** Floats around its place and shifts with the pointer. */
  | { type: "float" }
  /** Circles around a center, passing in front of and behind layer 1. */
  | { type: "orbit"; centerX: number; centerY: number; radiusX: number; radiusY: number; phase: number }
  /** Moves towards the pointer. `strength` 1 sticks to it. */
  | { type: "follow"; strength: number }
  /** Grows from its base when the pointer comes near. */
  | { type: "rise" }
  /** Stays in place and tilts like a camera horizon. */
  | { type: "level" };

export type SceneObject = {
  x: number;
  y: number;
  /** Degrees. */
  angle?: number;
  /** 0 = background, 1 = foreground. */
  depth: number;
  /** Length of the black 3D side. */
  extrusion?: number;
  /** Drawing order. Defaults to 1. */
  layer?: number;
  /** Left out on small screens. */
  wideOnly?: boolean;
  motion: Motion;
  shapes: Shape[];
};

const black = "#000000";
const white = "#ffffff";
const gray = "#d4d4d8";
const coral = pillColors.coral.base;
const yellow = pillColors.yellow.base;
const blue = pillColors.blue.base;
const pink = pillColors.pink.base;
const lilac = pillColors.lilac.base;
const sky = pillColors.blue.light;

const float: Motion = { type: "float" };

/** A box centered on the object's origin. */
function box(width: number, height: number, fill: string, radius = 0): Shape {
  return { kind: "rect", x: -width / 2, y: -height / 2, width, height, radius, fill, solid: true };
}

/** A line of placeholder text. */
function textLine(x: number, y: number, width: number, height = 7, fill = gray): Shape {
  return { kind: "rect", x, y, width, height, fill, stroke: 0 };
}

function line(points: number[], width = 2.5, strokeColor = black): Shape {
  return { kind: "path", points, stroke: width, strokeColor };
}

function heart(scale: number): Shape {
  const points: number[] = [];
  for (let i = 0; i < 28; i++) {
    const t = (i / 28) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    points.push(Number((x * scale).toFixed(2)), Number((y * scale).toFixed(2)));
  }
  return { kind: "path", points, closed: true, fill: white };
}

function rankBar(x: number, height: number, fill: string): SceneObject {
  return {
    x,
    y: 326,
    depth: 0.7,
    extrusion: 7,
    layer: 2,
    motion: { type: "rise" },
    shapes: [{ kind: "rect", x: -16, y: -height, width: 32, height, fill, solid: true }],
  };
}

function swatchCard(index: number, fill: string): SceneObject {
  const orbit = { centerX: 240, centerY: 176, radiusX: 168, radiusY: 92, phase: (index / 5) * Math.PI * 2 + 0.5 };
  const position = getOrbitPosition(orbit, 0);
  return {
    ...position,
    angle: (index - 2) * 5,
    depth: 0.8,
    extrusion: 6,
    motion: { type: "orbit", ...orbit },
    shapes: [
      box(62, 82, white),
      { kind: "rect", x: -31, y: -41, width: 62, height: 54, fill },
      textLine(-22, 21, 30),
      textLine(-22, 31, 18, 4),
    ],
  };
}

function feedFrame(x: number, y: number, angle: number, depth: number, fill: string, layer: number): SceneObject {
  return {
    x,
    y,
    angle,
    depth,
    extrusion: 8,
    layer,
    motion: float,
    shapes: [
      box(118, 204, white),
      { kind: "circle", x: -42, y: -84, radius: 8, fill },
      textLine(-28, -88, 48),
      { kind: "rect", x: -59, y: -68, width: 118, height: 118, fill },
      { kind: "circle", x: 22, y: -36, radius: 14, fill: white },
      { kind: "path", points: [-59, 50, -18, -8, 8, 26, 26, 6, 59, 50], closed: true, fill: white },
      textLine(-46, 63, 84),
      textLine(-46, 77, 56),
    ],
  };
}

export function getOrbitPosition(
  orbit: { centerX: number; centerY: number; radiusX: number; radiusY: number; phase: number },
  turn: number,
) {
  return {
    // Fixed decimals keep the server and browser markup identical.
    x: Number((orbit.centerX + Math.cos(orbit.phase + turn) * orbit.radiusX).toFixed(3)),
    y: Number((orbit.centerY + Math.sin(orbit.phase + turn) * orbit.radiusY).toFixed(3)),
  };
}

/** Drawing order after `turn` radians of orbit: the lower half of an orbit is in front. */
export function getLayer({ motion, layer = 1 }: SceneObject, turn: number) {
  return motion.type === "orbit" ? 1 + Math.sin(motion.phase + turn) * 0.5 : layer;
}

const websiteScene: SceneObject[] = [
  {
    x: 372,
    y: 84,
    angle: 6,
    depth: 0.25,
    extrusion: 6,
    layer: 0,
    wideOnly: true,
    motion: float,
    shapes: [
      box(140, 100, white),
      { kind: "rect", x: -70, y: -50, width: 140, height: 20, fill: lilac },
      textLine(-56, -16, 80),
      textLine(-56, 0, 60),
      textLine(-56, 16, 72),
    ],
  },
  {
    x: 192,
    y: 150,
    angle: -3,
    depth: 0.5,
    extrusion: 11,
    motion: float,
    shapes: [
      box(290, 204, white),
      { kind: "rect", x: -145, y: -102, width: 290, height: 30, fill: blue },
      { kind: "circle", x: -127, y: -87, radius: 5, fill: white },
      { kind: "circle", x: -110, y: -87, radius: 5, fill: white },
      { kind: "circle", x: -93, y: -87, radius: 5, fill: white },
      textLine(-125, -52, 130, 16, black),
      textLine(-125, -26, 104, 16, black),
      textLine(-125, 6, 120),
      textLine(-125, 20, 96),
      { kind: "rect", x: 26, y: -54, width: 98, height: 86, fill: yellow },
      { kind: "circle", x: 75, y: -11, radius: 24, fill: coral },
    ],
  },
  {
    x: 172,
    y: 282,
    angle: 2,
    depth: 1,
    extrusion: 8,
    layer: 3,
    motion: float,
    shapes: [
      box(244, 50, white, 25),
      { kind: "circle", x: -92, y: -2, radius: 9, fill: pink },
      line([-85, 5, -77, 13], 4),
      textLine(-62, -5, 108, 10),
      { kind: "circle", x: 96, y: 0, radius: 15, fill: black },
      line([91, 0, 101, 0], 2.5, white),
      line([97, -5, 102, 0, 97, 5], 2.5, white),
    ],
  },
  rankBar(346, 64, coral),
  rankBar(388, 106, yellow),
  rankBar(430, 154, lilac),
];

const designScene: SceneObject[] = [
  {
    x: 240,
    y: 176,
    depth: 0.1,
    layer: 0,
    motion: { type: "level" },
    shapes: [
      { kind: "circle", x: 0, y: 0, radius: 132, stroke: 1.5 },
      { kind: "circle", x: 0, y: 0, radius: 82, stroke: 1.5 },
      line([-210, 0, 210, 0], 1.5),
      line([0, -160, 0, 160], 1.5),
      line([-118, -118, 118, 118], 1.5),
      line([-118, 118, 118, -118], 1.5),
    ],
  },
  {
    x: 240,
    y: 176,
    angle: -6,
    depth: 0.5,
    extrusion: 10,
    layer: 1,
    motion: float,
    shapes: [
      box(128, 128, white),
      { kind: "rect", x: -46, y: -46, width: 42, height: 42, fill: blue },
      { kind: "circle", x: 25, y: -25, radius: 21, fill: coral },
      { kind: "path", points: [-46, 46, -25, 5, -4, 46], closed: true, fill: yellow },
      { kind: "path", points: [25, 4, 46, 25, 25, 46, 4, 25], closed: true, fill: pink },
    ],
  },
  ...[coral, yellow, blue, pink, lilac].map((fill, index) => swatchCard(index, fill)),
  {
    x: 60,
    y: 306,
    angle: 12,
    depth: 1,
    extrusion: 6,
    layer: 3,
    wideOnly: true,
    motion: float,
    shapes: [{ kind: "path", points: [0, -28, 30, 24, -30, 24], closed: true, fill: lilac, solid: true }],
  },
  {
    x: 428,
    y: 56,
    depth: 0.7,
    extrusion: 6,
    layer: 3,
    wideOnly: true,
    motion: float,
    shapes: [
      { kind: "circle", x: 0, y: 0, radius: 24, fill: yellow, solid: true },
      { kind: "circle", x: 0, y: 0, radius: 8, fill: white },
    ],
  },
];

const contentScene: SceneObject[] = [
  feedFrame(134, 186, -13, 0.35, blue, 0),
  feedFrame(346, 186, 13, 0.55, lilac, 1),
  feedFrame(240, 172, 0, 0.9, coral, 2),
  {
    x: 60,
    y: 310,
    angle: -8,
    depth: 0.7,
    extrusion: 7,
    layer: 3,
    wideOnly: true,
    motion: float,
    shapes: [
      box(76, 76, white),
      { kind: "rect", x: -30, y: -30, width: 60, height: 46, fill: yellow },
      textLine(-28, 23, 40, 6),
    ],
  },
  {
    x: 404,
    y: 66,
    angle: 10,
    depth: 1,
    extrusion: 7,
    layer: 4,
    motion: float,
    shapes: [{ kind: "circle", x: 0, y: 0, radius: 33, fill: pink, solid: true }, heart(1.05)],
  },
  {
    x: 78,
    y: 66,
    angle: -6,
    depth: 0.8,
    extrusion: 7,
    layer: 4,
    motion: float,
    shapes: [
      { kind: "path", points: [-38, -26, 38, -26, 38, 18, 2, 18, -16, 36, -16, 18, -38, 18], closed: true, fill: yellow, solid: true },
      { kind: "circle", x: -18, y: -4, radius: 4, fill: black },
      { kind: "circle", x: 0, y: -4, radius: 4, fill: black },
      { kind: "circle", x: 18, y: -4, radius: 4, fill: black },
    ],
  },
  {
    x: 420,
    y: 300,
    angle: 8,
    depth: 0.6,
    extrusion: 6,
    layer: 3,
    motion: float,
    shapes: [
      { kind: "circle", x: 0, y: 0, radius: 24, fill: white, solid: true },
      line([-10, 0, 10, 0], 4),
      line([0, -10, 0, 10], 4),
    ],
  },
];

const cornerSize = 34;
const cornerX = 176;
const cornerY = 118;

const photoScene: SceneObject[] = [
  {
    x: 240,
    y: 180,
    depth: 0.15,
    extrusion: 11,
    layer: 0,
    motion: float,
    shapes: [
      box(380, 260, sky),
      { kind: "circle", x: 92, y: -62, radius: 32, fill: yellow },
      { kind: "path", points: [-190, 130, -190, 62, -112, -34, -30, 72, 16, 130], closed: true, fill: lilac },
      { kind: "path", points: [-66, 130, 48, 6, 126, 84, 152, 58, 190, 96, 190, 130], closed: true, fill: coral },
    ],
  },
  {
    x: 240,
    y: 180,
    depth: 0.4,
    layer: 1,
    motion: { type: "level" },
    shapes: [
      line([-150, 0, -58, 0], 4),
      line([58, 0, 150, 0], 4),
      line([-150, -9, -150, 9], 4),
      line([150, -9, 150, 9], 4),
      line([-92, -26, -72, -26]),
      line([72, -26, 92, -26]),
      line([-92, 26, -72, 26]),
      line([72, 26, 92, 26]),
    ],
  },
  {
    x: 240,
    y: 180,
    depth: 0.6,
    layer: 1,
    motion: float,
    shapes: [
      line([-cornerX, -cornerY + cornerSize, -cornerX, -cornerY, -cornerX + cornerSize, -cornerY], 5),
      line([cornerX - cornerSize, -cornerY, cornerX, -cornerY, cornerX, -cornerY + cornerSize], 5),
      line([-cornerX, cornerY - cornerSize, -cornerX, cornerY, -cornerX + cornerSize, cornerY], 5),
      line([cornerX - cornerSize, cornerY, cornerX, cornerY, cornerX, cornerY - cornerSize], 5),
    ],
  },
  {
    x: 240,
    y: 180,
    depth: 1,
    layer: 4,
    motion: { type: "follow", strength: 0.85 },
    shapes: [
      { kind: "circle", x: 0, y: 0, radius: 30, stroke: 8, strokeColor: black },
      { kind: "circle", x: 0, y: 0, radius: 30, stroke: 3, strokeColor: white },
      line([-44, 0, -16, 0], 4),
      line([16, 0, 44, 0], 4),
      line([0, -44, 0, -16], 4),
      line([0, 16, 0, 44], 4),
      { kind: "circle", x: 0, y: 0, radius: 5, fill: coral },
    ],
  },
  {
    x: 398,
    y: 288,
    depth: 0.9,
    extrusion: 10,
    layer: 3,
    motion: { type: "follow", strength: 0.08 },
    shapes: [
      { kind: "circle", x: 0, y: 0, radius: 50, fill: white, solid: true },
      { kind: "circle", x: 0, y: 0, radius: 38, fill: black },
      { kind: "circle", x: 0, y: 0, radius: 27, fill: blue },
      { kind: "circle", x: 0, y: 0, radius: 12, fill: black },
      { kind: "circle", x: -11, y: -12, radius: 7, fill: white, stroke: 0 },
    ],
  },
  {
    x: 92,
    y: 74,
    angle: -4,
    depth: 0.85,
    extrusion: 6,
    layer: 3,
    motion: { type: "follow", strength: 0.16 },
    shapes: [
      line([-38, -20, 38, 20], 7),
      line([-38, 20, 38, -20], 7),
      { kind: "circle", x: -40, y: -21, radius: 17, fill: white, solid: true },
      { kind: "circle", x: 40, y: -21, radius: 17, fill: white, solid: true },
      { kind: "circle", x: -40, y: 21, radius: 17, fill: white, solid: true },
      { kind: "circle", x: 40, y: 21, radius: 17, fill: white, solid: true },
      box(48, 32, pink, 8),
      { kind: "circle", x: 0, y: 4, radius: 7, fill: black },
    ],
  },
  {
    x: 72,
    y: 284,
    depth: 0.6,
    extrusion: 6,
    layer: 3,
    wideOnly: true,
    motion: float,
    shapes: [
      { kind: "path", points: [0, 32, -18, 2, -22, -10, -16, -24, 0, -30, 16, -24, 22, -10, 18, 2], closed: true, fill: yellow, solid: true },
      { kind: "circle", x: 0, y: -9, radius: 8, fill: white },
    ],
  },
];

export type ServiceSceneId = "website" | "design" | "content" | "photo";

export const serviceScenes: Record<ServiceSceneId, SceneObject[]> = {
  website: websiteScene,
  design: designScene,
  content: contentScene,
  photo: photoScene,
};

/** How much of the full extrusion shows while an object is at rest. */
export const restingExtrusion = 0.8;
export const defaultStroke = 2.5;
