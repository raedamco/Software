import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  List,
  Grid2X2,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Space, Status } from "./garage";

const names: Record<Status | "all", string> = {
  all: "All",
  open: "Open",
  paid: "Paid",
  review: "Review",
  reviewed: "Reviewed",
};

function Vehicle({ reverse, compact }: { reverse: boolean; compact: boolean }) {
  return (
    <svg className="vehicle" viewBox="0 0 36 66" aria-hidden="true">
      <g transform={reverse ? "rotate(180 18 33)" : undefined}>
        <path
          d="M3 18Q3 6 7 4Q18 0 29 4Q33 6 33 18V56Q33 62 29 63Q18 65 7 63Q3 62 3 56Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M4 16Q4 7 9 5T27 5Q32 6 32 16L31 53Q31 60 28 61Q18 64 8 61Q4 60 4 53Z"
          fill="white"
          opacity=".16"
        />
        <path d="M8 7Q18 4 28 7L29 15Q19 12 7 15Z" fill="white" opacity=".16" />
        <path
          d="M5 19Q18 13 31 19L27 28Q18 26 9 28Z"
          fill="#172831"
          opacity=".87"
        />
        <path
          d="M6 19Q18 14 30 19L27 19Q16 16 6 21Z"
          fill="white"
          opacity=".33"
        />
        <path
          d="M8 27H4L1 28M28 27H32L35 28"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M5 23L8 30V38H5ZM5 40H8V46L5 52ZM31 23L28 30V38H31ZM31 40H28V46L31 52Z"
          fill="#172831"
          opacity=".76"
        />
        <rect
          x="9"
          y="29"
          width="18"
          height="17"
          rx="3"
          fill="white"
          opacity=".24"
        />
        {compact ? (
          <rect
            x="11"
            y="30"
            width="14"
            height="7"
            rx="2"
            fill="#172831"
            opacity=".8"
          />
        ) : null}
        <path
          d={
            compact
              ? "M9 44Q18 45 27 44L30 51Q18 54 6 51Z"
              : "M9 47Q18 48 27 47L30 55Q18 58 6 55Z"
          }
          fill="#172831"
          opacity=".82"
        />
        <path
          d="M6 10L10 7M26 7L30 10"
          stroke="#FAFEFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M6 59L10 60M26 60L30 59"
          stroke="#FEB9A6"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M14 61L22 61" stroke="#fff" strokeWidth="1" opacity=".7" />
      </g>
    </svg>
  );
}

function Lane({ out = false }: { out?: boolean }) {
  const Arrow = out ? ArrowLeft : ArrowRight;
  return (
    <div className="lane" aria-hidden="true">
      <span>
        <Arrow size={19} />
        {out ? "Exit" : "Entry"}
      </span>
      <b />
      <Arrow size={23} />
      <b />
      <Arrow size={23} />
      <b />
    </div>
  );
}

type FloorProps = {
  spaces: Space[];
  picked?: string;
  select: (id: string) => void;
};
export function FloorPlan({ spaces, picked, select }: FloorProps) {
  const [filter, setFilter] = useState<Status | "all">("all");
  const [list, setList] = useState(false);
  const reviewed = spaces.some((s) => s.status === "reviewed");
  const active = filter === "reviewed" && !reviewed ? "all" : filter;
  // Forget an unavailable filter so it cannot silently reactivate on the next review.
  useEffect(() => {
    if (filter !== active) setFilter(active);
  }, [active, filter]);
  const shown = spaces.filter((s) => active === "all" || s.status === active);
  const display = (s: Space) => {
    const selected = picked === s.id;
    const muted = !selected && active !== "all" && active !== s.status;
    return (
      <button
        key={s.id}
        id={"space-" + s.id}
        aria-pressed={selected}
        aria-label={
          list
            ? undefined
            : `${s.id}, ${s.reason ?? names[s.status]}${s.status === "reviewed" ? ", reviewed" : ""}`
        }
        onClick={() => select(s.id)}
        className={`bay ${s.status} ${muted ? "muted" : ""}`}
      >
        {s.status === "open" ? (
          <Plus size={17} strokeWidth={1.4} aria-hidden="true" />
        ) : (
          <Vehicle
            compact={s.number % 3 === 1}
            reverse={
              (Math.floor((s.number - 1) / 10) % 2 === 0) !==
              (s.number % 7 === 0)
            }
          />
        )}
        <span>{s.id}</span>
        {s.status === "reviewed" && (
          <i>
            <Check size={12} />
          </i>
        )}
        {s.status === "review" && <i aria-hidden="true">!</i>}
        {list && (
          <span className="list-status">
            {s.status === "review" ? s.reason : names[s.status]}
          </span>
        )}
      </button>
    );
  };
  return (
    <section className="panel plan" aria-label="Parking spaces">
      <div className="panel-title">
        <h2>{list ? "Space list" : "Floor plan"}</h2>
        <div className="switch" role="group" aria-label="View">
          <button
            aria-label="Floor plan"
            aria-pressed={!list}
            onClick={() => setList(false)}
          >
            <Grid2X2 size={16} />
          </button>
          <button
            aria-label="Space list"
            aria-pressed={list}
            onClick={() => setList(true)}
          >
            <List size={18} />
          </button>
        </div>
      </div>
      {list ? (
        <div className="space-list">
          {shown.map(display)}
          {shown.length === 0 && <p>No spaces match this filter.</p>}
        </div>
      ) : (
        <div className="diagram">
          {[0, 1, 2, 3].map((row) => (
            <div key={row}>
              <div className="row">
                {spaces.slice(row * 10, row * 10 + 10).map(display)}
              </div>
              {row === 0 && <Lane />}
              {row === 1 && <div className="partition" />}
              {row === 2 && <Lane out />}
            </div>
          ))}
        </div>
      )}
      <div className="legend" role="group" aria-label="Highlight spaces">
        {(Object.keys(names) as (Status | "all")[])
          .filter((k) => k !== "reviewed" || reviewed)
          .map((k) => (
            <button
              key={k}
              aria-pressed={active === k}
              onClick={() => setFilter(k === active ? "all" : k)}
            >
              {k !== "all" && <i className={k} />}
              {names[k]}
            </button>
          ))}
      </div>
    </section>
  );
}
