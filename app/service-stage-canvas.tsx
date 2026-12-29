"use client";

import { useCallback, useEffect, useRef } from "react";
import { Container, Graphics, type Application } from "pixi.js";
import { getExtrusionOffset, toRadians } from "./pills-layout";
import {
  defaultStroke,
  getLayer,
  getOrbitPosition,
  restingExtrusion,
  serviceScenes,
  stageHeight,
  stageWidth,
  type SceneObject,
  type ServiceSceneId,
  type Shape,
} from "./service-scenes";
import { usePixiStage, type Point, type StageController } from "./use-pixi-stage";

type ServiceStageCanvasProps = {
  scene: ServiceSceneId;
  onReady: () => void;
  onFail: () => void;
};

type StageBody = {
  object: SceneObject;
  view: Container;
  sides: Graphics[];
  phase: number;
  position: Point;
  velocity: Point;
  turn: number;
  spin: number;
  /** Size, animated from 0 when a scene appears. */
  scale: number;
  growth: number;
  /** Seconds before the object pops in. */
  delay: number;
};

type ServiceStageController = StageController & { setScene: (scene: ServiceSceneId) => void };

const maxStep = 1 / 120;
const smallScreenWidth = 640; // Tailwind's `sm`, as used by the SVG fallback.
const spring = { stiffness: 70, damping: 10 };
const turnSpring = { stiffness: 60, damping: 8 };
const growthSpring = { stiffness: 190, damping: 17 };
const orbitSpeed = 0.25;
const parallaxDistance = 26;
const shockwave = { radius: 260, speed: 420 };

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

function drawShape(graphics: Graphics, shape: Shape, silhouette = false) {
  if (shape.kind === "rect") {
    if (shape.radius) graphics.roundRect(shape.x, shape.y, shape.width, shape.height, shape.radius);
    else graphics.rect(shape.x, shape.y, shape.width, shape.height);
  } else if (shape.kind === "circle") {
    graphics.circle(shape.x, shape.y, shape.radius);
  } else {
    graphics.poly(shape.points, shape.closed ?? false);
  }

  const width = shape.stroke ?? defaultStroke;
  if (silhouette) graphics.fill(0x000000);
  else if (shape.fill) graphics.fill(shape.fill);
  if (width > 0) {
    graphics.stroke({
      width,
      color: silhouette ? 0x000000 : (shape.strokeColor ?? 0x000000),
      cap: "round",
      join: "round",
    });
  }
}

function createBody(object: SceneObject, index: number, isEntering: boolean): StageBody {
  const view = new Container();
  const sides: Graphics[] = [];

  if (object.extrusion) {
    const side = new Graphics();
    object.shapes.filter(({ solid }) => solid).forEach((shape) => drawShape(side, shape, true));
    sides.push(side, new Graphics(side.context));
  }
  const face = new Graphics();
  object.shapes.forEach((shape) => drawShape(face, shape));
  view.addChild(...sides, face);

  return {
    object,
    view,
    sides,
    phase: index * 1.9,
    position: { x: object.x, y: object.y },
    velocity: { x: 0, y: 0 },
    turn: 0,
    spin: 0,
    scale: isEntering ? 0 : 1,
    growth: 0,
    delay: isEntering ? index * 0.04 : 0,
  };
}

function createServiceStage(app: Application, initialScene: ServiceSceneId): ServiceStageController {
  // Everything is positioned in the 480x360 space of `service-scenes.ts`.
  const world = new Container();
  world.sortableChildren = true;
  app.stage.addChild(world);

  let activeScene = initialScene;
  let bodies: StageBody[] = [];
  let isSmallScreen: boolean | null = null;
  let elapsed = 0;

  function build(isEntering: boolean) {
    world.removeChildren().forEach((child) => child.destroy({ children: true }));
    elapsed = 0;
    bodies = serviceScenes[activeScene]
      .filter(({ wideOnly }) => !(wideOnly && isSmallScreen))
      .map((object, index) => createBody(object, index, isEntering));
    world.addChild(...bodies.map(({ view }) => view));
  }

  function step(delta: number, pointer: Point | null) {
    // -1 to 1 from the center of the stage.
    const aim = pointer
      ? { x: clamp(pointer.x / (stageWidth / 2) - 1, 1), y: clamp(pointer.y / (stageHeight / 2) - 1, 1) }
      : { x: 0, y: 0 };

    for (const body of bodies) {
      const { object, position, velocity, phase } = body;
      const { motion, depth } = object;

      if (body.delay > 0) {
        body.delay -= delta;
        continue;
      }

      const bob = Math.sin(elapsed * 1.1 + phase) - Math.sin(phase);
      let targetX = object.x + aim.x * parallaxDistance * depth;
      let targetY = object.y + aim.y * parallaxDistance * depth;
      let targetTurn = aim.x * 0.07 * depth;
      let targetScale = 1;

      if (motion.type === "float") {
        targetY += bob * 4 * depth;
        targetTurn += bob * 0.015;
      } else if (motion.type === "orbit") {
        const place = getOrbitPosition(motion, elapsed * orbitSpeed);
        targetX = place.x + aim.x * parallaxDistance * depth;
        targetY = place.y + aim.y * parallaxDistance * depth;
      } else if (motion.type === "follow") {
        const idle = { x: object.x + bob * 9, y: object.y + bob * 5 };
        targetX = pointer ? object.x + (pointer.x - object.x) * motion.strength : idle.x;
        targetY = pointer ? object.y + (pointer.y - object.y) * motion.strength : idle.y;
        targetTurn = clamp(velocity.x / 1400, 0.2);
      } else if (motion.type === "rise") {
        targetX = object.x;
        targetY = object.y;
        const distance = pointer ? Math.abs(pointer.x - object.x) : Number.POSITIVE_INFINITY;
        targetScale = 1 + bob * 0.04 + (distance < 70 ? 0.28 * (1 - distance / 70) : 0);
      } else {
        targetX = object.x;
        targetY = object.y;
        targetTurn = aim.x * 0.22 + bob * 0.02;
      }

      velocity.x += ((targetX - position.x) * spring.stiffness - velocity.x * spring.damping) * delta;
      velocity.y += ((targetY - position.y) * spring.stiffness - velocity.y * spring.damping) * delta;
      position.x += velocity.x * delta;
      position.y += velocity.y * delta;
      body.spin += ((targetTurn - body.turn) * turnSpring.stiffness - body.spin * turnSpring.damping) * delta;
      body.turn += body.spin * delta;
      body.growth += ((targetScale - body.scale) * growthSpring.stiffness - body.growth * growthSpring.damping) * delta;
      body.scale += body.growth * delta;
    }
  }

  function draw(pointer: Point | null) {
    const aimX = pointer ? clamp(pointer.x / (stageWidth / 2) - 1, 1) : 0;

    for (const { object, view, sides, position, velocity, turn, scale } of bodies) {
      const angle = toRadians(object.angle ?? 0) + turn;
      const size = Math.max(scale, 0);
      view.zIndex = getLayer(object, elapsed * orbitSpeed);
      view.position.set(position.x, position.y);
      view.rotation = angle;
      // Rank bars grow upwards; everything else scales evenly.
      view.scale.set(object.motion.type === "rise" ? Math.min(size * 1.5, 1) : size, size);

      // The black side leans away from the pointer, which turns the block in space.
      const reach = object.extrusion ?? 0;
      const side = getExtrusionOffset(angle, {
        x: reach * (restingExtrusion - aimX * 0.35 - clamp(velocity.x / 900, 0.3)),
        y: reach * (restingExtrusion - clamp(velocity.y / 900, 0.3)),
      });
      sides[0]?.position.set(side.x, side.y);
      sides[1]?.position.set(side.x / 2, side.y / 2);
    }
  }

  const toWorld = (point: Point): Point => ({
    x: (point.x - world.position.x) / world.scale.x,
    y: (point.y - world.position.y) / world.scale.y,
  });

  return {
    layout(width, height) {
      // Same fit as the SVG's default `preserveAspectRatio`.
      const scale = Math.min(width / stageWidth, height / stageHeight);
      world.scale.set(scale);
      world.position.set((width - stageWidth * scale) / 2, (height - stageHeight * scale) / 2);

      const isSmall = window.innerWidth < smallScreenWidth;
      if (isSmall !== isSmallScreen) {
        isSmallScreen = isSmall;
        build(false);
      }
    },

    update(deltaSeconds, { pointer }) {
      const worldPointer = pointer && toWorld(pointer);
      const steps = Math.ceil(deltaSeconds / maxStep);
      for (let i = 0; i < steps; i++) {
        elapsed += deltaSeconds / steps;
        step(deltaSeconds / steps, worldPointer);
      }
      draw(worldPointer);
    },

    tap(point) {
      const center = toWorld(point);
      for (const { object, position, velocity, delay } of bodies) {
        if (object.motion.type === "rise" || object.motion.type === "level" || delay > 0) continue;
        const dx = position.x - center.x;
        const dy = position.y - center.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance > shockwave.radius) continue;
        const strength = (1 - distance / shockwave.radius) * object.depth;
        velocity.x += (dx / distance) * strength * shockwave.speed;
        velocity.y += (dy / distance) * strength * shockwave.speed;
      }
    },

    setScene(scene) {
      if (scene === activeScene) return;
      activeScene = scene;
      build(true);
    },
  };
}

export default function ServiceStageCanvas({ scene, onReady, onFail }: ServiceStageCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(scene);
  const setup = useCallback((app: Application) => createServiceStage(app, sceneRef.current), []);
  const controllerRef = usePixiStage(hostRef, { setup, pointerInsideOnly: true, onReady, onFail });

  useEffect(() => {
    // The ref covers a change that arrives while PixiJS is still starting.
    sceneRef.current = scene;
    controllerRef.current?.setScene(scene);
  }, [scene, controllerRef]);

  return <div ref={hostRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
}
