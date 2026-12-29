import {
  getExtrusionOffset,
  getPillFinish,
  toRadians,
  type Pill,
  type PillLayout,
} from "./pills-layout";

type StaticPillsProps = {
  layout: PillLayout;
};

function renderPill(pill: Pill, index: number) {
  const { color, extrusion } = getPillFinish(pill);
  const side = getExtrusionOffset(toRadians(pill.angle), { x: extrusion * 0.8, y: extrusion * 0.8 });
  // Fixed decimals keep the server and browser markup identical.
  const shadow = (scale: number) => `${(side.x * scale).toFixed(2)}px ${(side.y * scale).toFixed(2)}px 0 0 #000`;

  return (
    <span
      key={index}
      data-pill=""
      className="absolute rounded-full border-2 border-black"
      style={{
        left: `${pill.x}%`,
        top: `${pill.y}%`,
        width: pill.length,
        height: pill.thickness,
        transform: `translate(-50%, -50%) rotate(${pill.angle}deg)`,
        background: `linear-gradient(180deg, ${color.light}, ${color.base} 45%, ${color.shade})`,
        boxShadow: `${shadow(0.5)}, ${shadow(1)}`,
      }}
    >
      <span className="absolute inset-0.5 rounded-full border-[1.5px] border-white/45" />
      <span className="absolute inset-x-[16%] top-[16%] h-[16%] rounded-full bg-white/85" />
    </span>
  );
}

/** Motionless CSS pills. Place inside a `relative isolate` parent. */
export default function StaticPills({ layout }: StaticPillsProps) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="lg:hidden">{layout.compact.map(renderPill)}</div>
      <div className="hidden lg:block">{layout.wide.map(renderPill)}</div>
    </div>
  );
}
