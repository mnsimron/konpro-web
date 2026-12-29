import { getExtrusionOffset, toRadians } from "./pills-layout";
import {
  defaultStroke,
  getLayer,
  restingExtrusion,
  serviceScenes,
  stageHeight,
  stageWidth,
  type SceneObject,
  type ServiceSceneId,
  type Shape,
} from "./service-scenes";

type ServiceStageFallbackProps = {
  scene: ServiceSceneId;
};

function renderShape(shape: Shape, key: number | string, silhouette = false) {
  const paint = {
    fill: silhouette ? "#000" : (shape.fill ?? "none"),
    stroke: silhouette ? "#000" : (shape.strokeColor ?? "#000"),
    strokeWidth: shape.stroke ?? defaultStroke,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;

  if (shape.kind === "rect") {
    return <rect key={key} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={shape.radius} {...paint} />;
  }
  if (shape.kind === "circle") {
    return <circle key={key} cx={shape.x} cy={shape.y} r={shape.radius} {...paint} />;
  }
  const points = shape.points.join(" ");
  return shape.closed ? <polygon key={key} points={points} {...paint} /> : <polyline key={key} points={points} {...paint} />;
}

function renderObject({ x, y, angle = 0, extrusion = 0, wideOnly, shapes }: SceneObject, key: number) {
  const side = getExtrusionOffset(toRadians(angle), {
    x: extrusion * restingExtrusion,
    y: extrusion * restingExtrusion,
  });
  const silhouette = extrusion > 0 ? shapes.filter(({ solid }) => solid) : [];

  return (
    <g key={key} transform={`translate(${x} ${y}) rotate(${angle})`} className={wideOnly ? "max-sm:hidden" : undefined}>
      {[1, 0.5].map((scale) => (
        // Fixed decimals keep the server and browser markup identical.
        <g key={scale} transform={`translate(${(side.x * scale).toFixed(2)} ${(side.y * scale).toFixed(2)})`}>
          {silhouette.map((shape, index) => renderShape(shape, index, true))}
        </g>
      ))}
      {shapes.map((shape, index) => renderShape(shape, index))}
    </g>
  );
}

/** Motionless SVG version of a service scene. */
export default function ServiceStageFallback({ scene }: ServiceStageFallbackProps) {
  return (
    <svg viewBox={`0 0 ${stageWidth} ${stageHeight}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
      {[...serviceScenes[scene]]
        .sort((a, b) => getLayer(a, 0) - getLayer(b, 0))
        .map(renderObject)}
    </svg>
  );
}
