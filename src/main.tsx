import {
  StrictMode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  CarFront,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  CircleParking,
  Clock3,
  Layers,
  MapPin,
  RotateCcw,
  ScanLine,
  TriangleAlert,
} from "lucide-react";
import {
  activity,
  clock,
  floor,
  initialView,
  levels,
  now,
  summarize,
  type Level,
} from "./garage";
import { FloorPlan } from "./FloorPlan";
import { Details, Queue } from "./Review";
import { Occupancy, Trend } from "./Occupancy";
import "./styles.css";

const home = "https://raedam-front-facing-website.web.app/";
const admin = "https://raedam-internal.web.app/";

const initial = initialView(location.search);
function App() {
  const [level, setLevel] = useState<Level>(initial.level);
  const [reviews, setReviews] = useState<string[]>([]);
  const [picked, select] = useState(initial.space);
  const [analysis, setAnalysis] = useState(initial.analysis);
  const [key, setKey] = useState(0);
  const [message, setMessage] = useState("");
  const spaces = floor(level, reviews);
  const { occupied, capacity, open, queue, percentage } = summarize(spaces);
  const selected = spaces.find((s) => s.id === picked);
  const events = activity(spaces, reviews);

  useEffect(() => {
    document.title = (analysis ? "Occupancy" : "Enforcement") + " · Raedam";
  }, [analysis]);
  useEffect(() => {
    const query = new URLSearchParams();
    if (picked) query.set("space", picked);
    else {
      if (level !== 2) query.set("level", String(level));
      if (analysis) query.set("view", "occupancy");
    }
    history.replaceState(null, "", query.size ? "/?" + query : "/");
  }, [picked, analysis, level]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timer);
  }, [message]);
  const returnTarget = useRef("");
  const closeDetails = useCallback(() => {
    returnTarget.current = picked;
    select("");
  }, [picked]);
  // A review can remove the selected space from the filtered list.
  // Wait for React to commit the new rows before choosing a focus target.
  useLayoutEffect(() => {
    if (picked || !returnTarget.current) return;
    const target =
      document.getElementById("space-" + returnTarget.current) ??
      document.querySelector<HTMLButtonElement>(
        '.legend button[aria-pressed="true"]',
      );
    returnTarget.current = "";
    target?.focus();
  }, [picked]);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && picked) closeDetails();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked, closeDetails]);
  function change(next: Level) {
    select("");
    setLevel(next);
  }
  function switchTab(next: boolean) {
    setAnalysis(next);
    select("");
  }
  function reset() {
    change(2);
    setReviews([]);
    setAnalysis(false);
    setKey((k) => k + 1);
    setMessage("Demo reset");
  }
  function resolve() {
    const done = reviews.includes(picked);
    setReviews(
      done ? reviews.filter((id) => id !== picked) : [picked, ...reviews],
    );
    setMessage(
      `Space ${picked} ${done ? "returned to queue" : "marked reviewed"}`,
    );
    closeDetails();
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <a href={home} aria-label="Raedam home">
            <img src="/raedam.svg" width="117" height="20" alt="Raedam" />
          </a>
          <nav aria-label="Workspace">
            <button
              id="enforcement"
              aria-pressed={!analysis}
              onClick={() => switchTab(false)}
            >
              <ScanLine size={18} />
              Enforcement
            </button>
            <button
              id="analytics"
              aria-pressed={analysis}
              onClick={() => switchTab(true)}
            >
              <ChartNoAxesColumn size={18} />
              Occupancy
            </button>
            <a href={admin}>
              Admin <ArrowUpRight size={15} />
            </a>
          </nav>
          <div className="utilities">
            <span className="demo">
              <i />
              Demo mode
            </span>
            <button id="reset" onClick={reset}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="titlebar">
          <div>
            <h1>Riverplace Garage</h1>
            <p>
              <span>
                <MapPin size={15} /> Portland, OR
              </span>
              <span>
                <Clock3 size={14} /> {clock(now)} PT
              </span>
            </p>
          </div>
          <label className="level">
            <Layers size={17} />
            <select
              value={level}
              onChange={(event) => change(Number(event.target.value) as Level)}
              aria-label="Garage level"
            >
              {levels.map((l) => (
                <option key={l} value={l}>
                  Level {l}
                </option>
              ))}
            </select>
            <ChevronDown size={16} />
          </label>
        </div>
        <section
          className="metrics panel"
          aria-label={"Level " + level + " overview"}
        >
          <div className="overall">
            <div>
              <span>Occupancy</span>
              <strong>{percentage}%</strong>
            </div>
            <Trend small level={level} />
          </div>
          <div>
            <div>
              <span>Occupied</span>
              <strong>
                {occupied} <small>/ {capacity}</small>
              </strong>
            </div>
            <CarFront size={24} />
          </div>
          <div>
            <div>
              <span>Open spaces</span>
              <strong>{open}</strong>
            </div>
            <CircleParking size={24} />
          </div>
          <div>
            <div>
              <span>Needs review</span>
              <strong>{queue.length}</strong>
            </div>
            <TriangleAlert size={24} />
          </div>
        </section>
        {analysis ? (
          <Occupancy level={level} change={change} />
        ) : (
          <div className="layout">
            <FloorPlan
              key={key + "-" + level}
              spaces={spaces}
              picked={picked}
              select={select}
            />
            {selected ? (
              <Details space={selected} back={closeDetails} resolve={resolve} />
            ) : (
              <Queue queue={queue} events={events} select={select} />
            )}
          </div>
        )}
      </main>
      <footer className="wrap">
        <span>Simulated garage data · Changes reset on refresh</span>
        <a href={home}>
          Explore Raedam <ArrowUpRight size={15} />
        </a>
      </footer>
      <div role="status">
        {message && (
          <span>
            <Check size={16} />
            {message}
          </span>
        )}
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
