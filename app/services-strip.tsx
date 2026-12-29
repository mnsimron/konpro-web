import { LuAsterisk } from "react-icons/lu";
import { services } from "./services";

// Three copies, each at least half the viewport wide, so the loop never shows a gap.
const copies = [0, 1, 2];

/** Moving strip of service names. Wraps into a static list when motion is reduced. */
export default function ServicesStrip() {
  return (
    // Focusable so that keyboard and touch users can pause it too.
    <div
      role="group"
      aria-label="Layanan kami"
      tabIndex={0}
      className="services-strip overflow-hidden border-y-2 border-black bg-[#f2f2ef] font-mono text-xs font-bold uppercase focus-visible:outline-2 focus-visible:-outline-offset-6 focus-visible:outline-black"
    >
      <div className="services-strip-track flex w-max py-5 motion-reduce:mx-auto motion-reduce:w-auto motion-reduce:max-w-6xl motion-reduce:px-5">
        {copies.map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy > 0 || undefined}
            className={`flex min-w-[50vw] shrink-0 items-center justify-around motion-reduce:min-w-0 motion-reduce:shrink motion-reduce:grow motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3 ${
              copy > 0 ? "motion-reduce:hidden" : ""
            }`}
          >
            {services.map(({ stripLabel }) => (
              <li key={stripLabel} className="group flex shrink-0 items-center whitespace-nowrap">
                <span className="px-4 sm:px-6">{stripLabel}</span>
                <LuAsterisk className="h-4 w-4 motion-reduce:group-last:hidden" aria-hidden="true" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
