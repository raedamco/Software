import { ChartNoAxesCombined, ChevronRight } from "lucide-react";
import { useState } from "react";
import { clock, floor, levels, series, summarize, type Level } from "./garage";

function path(level: Level) {
  const coords = series(level).map(({ percent, time }) => ({
    x: ((time - 360) * 100) / 60,
    y: (100 - percent) * 3,
  }));
  return coords.reduce(
    (d, { x, y }, i) =>
      i
        ? `${d} C ${x - 50} ${coords[i - 1].y} ${x - 50} ${y} ${x} ${y}`
        : `M${x} ${y}`,
    "",
  );
}

export function Trend({
  level,
  small = false,
}: {
  level: Level;
  small?: boolean;
}) {
  const d = path(level);
  return (
    <svg
      className={small ? "spark" : "chart"}
      viewBox="-2 -2 834 304"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={small ? "mini" : "fill"}
          gradientTransform="rotate(90)"
        >
          <stop offset="0%" stopColor="#5db879" stopOpacity=".34" />
          <stop offset="100%" stopColor="#80e493" stopOpacity=".01" />
        </linearGradient>
      </defs>
      <path d={d + " V300 H0 Z"} fill={small ? "url(#mini)" : "url(#fill)"} />
      <path
        d={d}
        stroke="#1f704f"
        strokeWidth={small ? 2 : 3}
        strokeLinecap="round"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

type Props = { level: Level; change: (level: Level) => void };
export function Occupancy({ level, change }: Props) {
  const [hour, setHour] = useState(series(level).length - 1);
  const data = series(level);
  const { time, percent, count } = data[hour];
  const peak = data.reduce((a, b) => (a.count > b.count ? a : b));
  const all = levels.map((l) => summarize(floor(l)));
  return (
    <div className="layout occupancy">
      <section className="panel">
        <div className="panel-title">
          <h2>Occupancy by hour</h2>
          <span className="aside">Today · Level {level}</span>
        </div>
        <div className="readout" aria-live="polite">
          <b>{percent}%</b>
          <span>
            {count} occupied at {clock(time)}
          </span>
        </div>
        <div className="plot">
          <div className="intervals">
            {[100, 75, 50, 25, 0].map((n) => (
              <div key={n}>
                <span>{n}%</span>
              </div>
            ))}
          </div>
          <Trend level={level} />
          <div
            className="probes"
            role="group"
            aria-label="Inspect occupancy by hour"
          >
            {data.map((sample, i) => (
              <button
                key={i}
                aria-label={`${i === data.length - 1 ? "Now, " + clock(sample.time) : clock(sample.time).replace(":00 ", " ")}, ${sample.percent}% occupied`}
                aria-pressed={hour === i}
                onPointerEnter={() => setHour(i)}
                onFocus={() => setHour(i)}
                onClick={() => setHour(i)}
              >
                <svg
                  viewBox="0 0 100 300"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d={`M50 300 V${(100 - sample.percent) * 3}`}
                    stroke="currentColor"
                    strokeDasharray="5 5"
                  />
                  <path
                    d={`M50 ${(100 - sample.percent) * 3}h0.01`}
                    vectorEffect="non-scaling-stroke"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                </svg>
                <span>
                  {i === data.length - 1
                    ? "Now"
                    : clock(sample.time).replace(":00 ", " ")}
                </span>
              </button>
            ))}
          </div>
        </div>
        <p className="caption">
          <ChartNoAxesCombined size={18} />
          Peak occupancy was {peak.percent}% at {clock(peak.time)}.
        </p>
      </section>
      <aside className="panel levels">
        <div className="panel-title">
          <h2>Garage overview</h2>
        </div>
        <div className="total">
          <b>{all.reduce((sum, x) => sum + x.occupied, 0)}</b>
          <span> / 120 spaces occupied</span>
        </div>
        {levels.map((l, i) => (
          <button key={l} onClick={() => change(l)} aria-pressed={l === level}>
            <span>
              Level {l}
              <span>
                {all[i].occupied} / {all[i].capacity} occupied
              </span>
            </span>
            <strong>
              {all[i].percentage}% <ChevronRight size={15} />
            </strong>
            <progress
              max={40}
              value={all[i].occupied}
              aria-label={"Level " + l + " occupied spaces"}
            />
          </button>
        ))}
        <p className="aside">Select a level to compare its hourly trend.</p>
      </aside>
    </div>
  );
}
