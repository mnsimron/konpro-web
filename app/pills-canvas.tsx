"use client";

import { useCallback, useRef } from "react";
import { Container, FillGradient, Graphics, type Application } from "pixi.js";
import {
  getExtrusionOffset,
  getPillFinish,
  toRadians,
  wideLayoutMinWidth,
  type Pill,
  type PillColor,
  type PillLayout,
} from "./pills-layout";
import { usePixiStage, type Point, type StageController, type StageInput } from "./use-pixi-stage";

type PillsCanvasProps = {
  layout: PillLayout;
  onReady: () => void;
  onFail: () => void;
};

type PillBody = {
  pill: Pill;
  view: Container;
  sides: Graphics[];
  highlight: Graphics;
  phase: number;
  extrusion: number;
  /** Resting place. */
  home: Point;
  position: Point;
  velocity: Point;
  /** Rotation away from the resting angle, in radians. */
  turn: number;
  spin: number;
};

type Rect = { left: number; top: number; right: number; bottom: number };

const maxStep = 1 / 120;
const floatDistance = 6;
const parallaxDistance = 12;

const spring = { stiffness: 34, damping: 5.5 };
const turnSpring = { stiffness: 40, damping: 6 };
const pointerPush = { radius: 170, force: 1500 };
const shockwave = { radius: 460, speed: 620, spin: 5 };
const pillGap = 6;
/** Clear space between the text and the outline of a pill. */
const textMargin = 5;
/** Circles along the axis of a capsule, used for collisions. */
const axisSamples = [-1, -0.5, 0, 0.5, 1];

// One gradient per finish, shared by every mount. PixiJS keeps references to them internally,
// so destroying them on unmount triggers warnings; their GPU copies go away with the renderer.
const gradients = new Map<string, FillGradient>();

function getGradient({ light, base, shade }: PillColor) {
  let gradient = gradients.get(base);
  if (!gradient) {
    gradient = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
      textureSpace: "local",
      colorStops: [
        { offset: 0, color: light },
        { offset: 0.45, color: base },
        { offset: 1, color: shade },
      ],
    });
    gradients.set(base, gradient);
  }
  return gradient;
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

function createBody(pill: Pill, index: number): PillBody {
  const { length, thickness } = pill;
  const { color, extrusion } = getPillFinish(pill);
  const view = new Container();

  const side = new Graphics()
    .roundRect(-length / 2, -thickness / 2, length, thickness, thickness / 2)
    .fill(0x000000);
  // Two copies, half a depth apart, read as one solid side.
  const sides = [side, new Graphics(side.context)];

  const face = new Graphics()
    .roundRect(-length / 2, -thickness / 2, length, thickness, thickness / 2)
    .fill(getGradient(color))
    .stroke({ width: 2, color: 0x000000, alignment: 1 })
    .roundRect(-length / 2 + 4, -thickness / 2 + 4, length - 8, thickness - 8, thickness / 2 - 4)
    .stroke({ width: 1.5, color: 0xffffff, alpha: 0.45 });
  const highlight = new Graphics()
    .roundRect(-length * 0.34, -thickness * 0.32, length * 0.68, thickness * 0.16, thickness * 0.08)
    .fill({ color: 0xffffff, alpha: 0.85 });

  view.addChild(...sides, face, highlight);

  return {
    pill,
    view,
    sides,
    highlight,
    phase: index * 1.7,
    extrusion,
    home: { x: 0, y: 0 },
    position: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
    turn: 0,
    spin: 0,
  };
}

function getAxis({ pill, turn }: PillBody): Point {
  const angle = toRadians(pill.angle) + turn;
  const reach = (pill.length - pill.thickness) / 2;
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
}

/** Pushes two overlapping pills apart and lets them bounce softly. */
function collide(a: PillBody, b: PillBody) {
  const reach = (a.pill.length + b.pill.length) / 2 + pillGap;
  if (Math.abs(a.position.x - b.position.x) > reach || Math.abs(a.position.y - b.position.y) > reach) return;

  const axisA = getAxis(a);
  const axisB = getAxis(b);
  let closest = Number.POSITIVE_INFINITY;
  let normal: Point = { x: 1, y: 0 };

  for (const s of axisSamples) {
    for (const t of axisSamples) {
      const dx = b.position.x + axisB.x * t - (a.position.x + axisA.x * s);
      const dy = b.position.y + axisB.y * t - (a.position.y + axisA.y * s);
      const distance = Math.hypot(dx, dy);
      if (distance < closest) {
        closest = distance;
        if (distance > 0) normal = { x: dx / distance, y: dy / distance };
      }
    }
  }

  const overlap = (a.pill.thickness + b.pill.thickness) / 2 + pillGap - closest;
  if (overlap <= 0) return;

  const massA = a.pill.length * a.pill.thickness;
  const massB = b.pill.length * b.pill.thickness;
  const shareA = massB / (massA + massB);
  const shareB = 1 - shareA;
  // Correcting only part of the overlap per step keeps the contact soft.
  const correction = overlap * 0.3;
  a.position.x -= normal.x * correction * shareA;
  a.position.y -= normal.y * correction * shareA;
  b.position.x += normal.x * correction * shareB;
  b.position.y += normal.y * correction * shareB;

  const approach =
    (b.velocity.x - a.velocity.x) * normal.x + (b.velocity.y - a.velocity.y) * normal.y;
  if (approach >= 0) return;
  const impulse = -approach * 1.4;
  a.velocity.x -= normal.x * impulse * shareA;
  a.velocity.y -= normal.y * impulse * shareA;
  b.velocity.x += normal.x * impulse * shareB;
  b.velocity.y += normal.y * impulse * shareB;
}

/** Hard limit: whatever the forces do, a pill never ends a step on top of the text. */
function keepOutOf(zone: Rect, body: PillBody) {
  const { pill, position, velocity, extrusion } = body;
  const clearance = pill.thickness / 2 + textMargin;
  // The black side extends down and to the right, so the text needs more room there.
  const left = zone.left - clearance - extrusion;
  const top = zone.top - clearance - extrusion;
  const right = zone.right + clearance;
  const bottom = zone.bottom + clearance;
  const axis = getAxis(body);
  const reachX = Math.abs(axis.x);
  const reachY = Math.abs(axis.y);

  const exits = [
    { depth: position.x + reachX - left, x: -1, y: 0 },
    { depth: right - (position.x - reachX), x: 1, y: 0 },
    { depth: position.y + reachY - top, x: 0, y: -1 },
    { depth: bottom - (position.y - reachY), x: 0, y: 1 },
  ];
  const exit = exits.reduce((best, candidate) => (candidate.depth < best.depth ? candidate : best));
  if (exit.depth <= 0) return;

  position.x += exit.x * exit.depth;
  position.y += exit.y * exit.depth;
  const inward = velocity.x * exit.x + velocity.y * exit.y;
  if (inward < 0) {
    velocity.x -= exit.x * inward * 1.35;
    velocity.y -= exit.y * inward * 1.35;
  }
}

function createPillScene(app: Application, host: HTMLElement, layout: PillLayout): StageController {
  let bodies: PillBody[] = [];
  let activePills: Pill[] | null = null;
  let safeZones: Rect[] = [];
  let width = 1;
  let height = 1;
  let elapsed = 0;

  function measureSafeZones() {
    const bounds = host.getBoundingClientRect();
    const elements = host.parentElement?.querySelectorAll("[data-pill-safe-zone]") ?? [];
    safeZones = Array.from(elements, (element) => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left - bounds.left,
        top: rect.top - bounds.top,
        right: rect.right - bounds.left,
        bottom: rect.bottom - bounds.top,
      };
    });
  }

  function step(delta: number, { pointer, scrollVelocity }: StageInput) {
    const scrollPush = clamp(scrollVelocity / 1500, 1);

    for (const body of bodies) {
      const { pill, home, position, velocity, phase } = body;
      // Closer layers move more, which reads as depth. The float starts at zero so that
      // the first frame lines up with the CSS pills.
      const reach = 0.4 + pill.depth * 0.6;
      const sway = Math.sin(elapsed * 0.7 + phase) - Math.sin(phase);
      const target = {
        x: home.x + sway * floatDistance * reach * 0.4,
        y: home.y + sway * floatDistance * reach - scrollPush * 26 * pill.depth,
      };
      let forceX = 0;
      let forceY = 0;

      if (pointer) {
        target.x += (0.5 - pointer.x / width) * parallaxDistance * pill.depth;
        target.y += (0.5 - pointer.y / height) * parallaxDistance * pill.depth;

        const dx = position.x - pointer.x;
        const dy = position.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < pointerPush.radius) {
          const force = (1 - distance / pointerPush.radius) * pointerPush.force * reach;
          forceX = (dx / distance) * force;
          forceY = (dy / distance) * force;
        }
      }

      velocity.x += ((target.x - position.x) * spring.stiffness - velocity.x * spring.damping + forceX) * delta;
      velocity.y += ((target.y - position.y) * spring.stiffness - velocity.y * spring.damping + forceY) * delta;
      position.x += velocity.x * delta;
      position.y += velocity.y * delta;

      const targetTurn = sway * 0.03 + clamp(velocity.x / 900, 0.3) + scrollPush * 0.22 * pill.depth;
      body.spin += ((targetTurn - body.turn) * turnSpring.stiffness - body.spin * turnSpring.damping) * delta;
      body.turn += body.spin * delta;
    }

    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) collide(bodies[i], bodies[j]);
    }
    for (const body of bodies) {
      for (const zone of safeZones) keepOutOf(zone, body);
    }
  }

  function draw() {
    for (const { pill, view, sides, highlight, extrusion, position, velocity, turn } of bodies) {
      const angle = toRadians(pill.angle) + turn;
      view.position.set(position.x, position.y);
      view.rotation = angle;

      // The side trails behind the movement, within the room that `keepOutOf` reserves for it.
      const side = getExtrusionOffset(angle, {
        x: extrusion * (0.8 - clamp(velocity.x / 500, 0.2)),
        y: extrusion * (0.8 - clamp(velocity.y / 500, 0.2)),
      });
      sides[0].position.set(side.x, side.y);
      sides[1].position.set(side.x / 2, side.y / 2);
      highlight.position.set(clamp(-velocity.x / 60, pill.length * 0.08), 0);
    }
  }

  return {
    layout(nextWidth, nextHeight) {
      width = nextWidth;
      height = nextHeight;

      const pills = window.innerWidth < wideLayoutMinWidth ? layout.compact : layout.wide;
      const isNewSet = pills !== activePills;
      if (isNewSet) {
        activePills = pills;
        app.stage.removeChildren().forEach((child) => child.destroy({ children: true }));
        bodies = pills.map(createBody).sort((a, b) => a.pill.depth - b.pill.depth);
        if (bodies.length > 0) app.stage.addChild(...bodies.map(({ view }) => view));
      }

      measureSafeZones();
      for (const body of bodies) {
        const home = { x: (body.pill.x / 100) * width, y: (body.pill.y / 100) * height };
        if (isNewSet) body.position = { ...home };
        else {
          body.position.x += home.x - body.home.x;
          body.position.y += home.y - body.home.y;
        }
        body.home = home;
        for (const zone of safeZones) keepOutOf(zone, body);
      }
    },

    update(deltaSeconds, input) {
      const steps = Math.ceil(deltaSeconds / maxStep);
      for (let i = 0; i < steps; i++) {
        elapsed += deltaSeconds / steps;
        step(deltaSeconds / steps, input);
      }
      draw();
    },

    tap(point) {
      for (const body of bodies) {
        const dx = body.position.x - point.x;
        const dy = body.position.y - point.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance > shockwave.radius) continue;
        const strength = (1 - distance / shockwave.radius) * (0.5 + body.pill.depth * 0.5);
        body.velocity.x += (dx / distance) * strength * shockwave.speed;
        body.velocity.y += (dy / distance) * strength * shockwave.speed;
        body.spin += Math.sign(dx || 1) * strength * shockwave.spin;
      }
    },
  };
}

export default function PillsCanvas({ layout, onReady, onFail }: PillsCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const setup = useCallback(
    (app: Application, host: HTMLElement) => createPillScene(app, host, layout),
    [layout],
  );
  usePixiStage(hostRef, { setup, onReady, onFail });

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    />
  );
}
