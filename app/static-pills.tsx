import { pillColors, pillOpacity, type Pill, type PillLayout } from "./pills-layout";

type StaticPillsProps = {
  layout: PillLayout;
};

function renderPill(pill: Pill, index: number) {
  const { light, base, shade } = pillColors[pill.color];

  return (
    <span
      key={index}
      className="absolute rounded-full border-2 border-black"
      style={{
        left: `${pill.x}%`,
        top: `${pill.y}%`,
        width: pill.length,
        height: pill.thickness,
        opacity: pillOpacity(pill.depth),
        transform: `translate(-50%, -50%) rotate(${pill.angle}deg)`,
        background: `linear-gradient(180deg, ${light}, ${base} 45%, ${shade})`,
      }}
    >
      <span className="absolute inset-x-[16%] top-[16%] h-[16%] rounded-full bg-white/80" />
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
