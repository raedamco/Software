// The scenario clock is intentionally frozen. All times are minutes after midnight in Portland.
export const now = 14 * 60 + 18;
export const levels = [1, 2, 3] as const;
export type Level = (typeof levels)[number];
export type Status = "open" | "paid" | "review" | "reviewed";
export type Reason = "Session expired" | "No session";
export type Space = {
  id: string;
  level: Level;
  number: number;
  status: Status;
  reason?: Reason;
  since: number;
  end?: number;
  start?: number;
};
export type Activity = { id: string; time: number; event: string };

type Floor = {
  open: number[];
  // The second value is the time elapsed since expiry or first detection.
  alerts: [number, number, Reason][];
  counts: number[];
};

const scenario: Record<Level, Floor> = {
  1: {
    open: [3, 7, 15, 24, 33, 34],
    alerts: [
      [9, 14, "Session expired"],
      [35, 7, "No session"],
    ],
    counts: [6, 9, 19, 30, 34, 37, 38, 36],
  },
  2: {
    open: [2, 5, 8, 16, 19, 21, 24, 30, 35, 36],
    alerts: [
      [14, 18, "Session expired"],
      [7, 12, "No session"],
      [32, 7, "Session expired"],
      [26, 4, "No session"],
    ],
    counts: [3, 6, 12, 24, 31, 34, 36, 28],
  },
  3: {
    open: [
      1, 2, 4, 7, 8, 9, 13, 14, 15, 20, 21, 25, 27, 29, 31, 35, 36, 39, 40,
    ],
    alerts: [[17, 11, "No session"]],
    counts: [1, 2, 7, 12, 20, 23, 25, 22],
  },
};

export function clock(minute: number) {
  const hours = Math.floor(minute / 60);
  return `${hours % 12 || 12}:${String(minute % 60).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

export function floor(level: Level, reviewed: readonly string[] = []): Space[] {
  const { open, alerts } = scenario[level];
  return Array.from({ length: 40 }, (_, i) => {
    const number = i + 1;
    const id = "ABC"[level - 1] + String(number).padStart(2, "0");
    const base = { level, number, id };
    const minutes = 5 + ((number * 7 + level * 4) % 48);
    if (open.includes(number))
      return { ...base, status: "open", since: now - minutes };
    const alert = alerts.find(([n]) => n === number);
    if (alert) {
      const [, age, reason] = alert;
      const status = reviewed.includes(id) ? "reviewed" : "review";
      if (reason === "No session")
        return { ...base, status, reason, since: now - age };
      const end = now - age;
      return { ...base, status, reason, since: end - 61, start: end - 60, end };
    }
    const start = now - (id === "B12" ? 3 : minutes);
    return {
      ...base,
      status: "paid",
      since: start - 1,
      start,
      end: start + 60,
    };
  });
}

export function summarize(spaces: Space[]) {
  const open = spaces.filter((s) => s.status === "open").length;
  const occupied = spaces.length - open;
  const queue = spaces
    .filter((s) => s.status === "review")
    .sort((a, b) => (a.end ?? a.since) - (b.end ?? b.since));
  return {
    capacity: spaces.length,
    occupied,
    open,
    queue,
    percentage: Math.round((occupied * 100) / spaces.length),
  };
}

export function activity(spaces: Space[], reviews: string[]): Activity[] {
  const changes = spaces.flatMap((s) => {
    if (s.status === "open")
      return [{ time: s.since, id: s.id, event: "Vehicle departed" }];
    const events = [{ time: s.since, id: s.id, event: "Vehicle detected" }];
    if (s.start)
      events.push({ time: s.start, id: s.id, event: "Session started" });
    if (s.end && s.end < now)
      events.push({ time: s.end, id: s.id, event: "Session expired" });
    return events;
  });
  const completed = reviews
    .filter((id) => spaces.some((s) => s.id === id))
    .map((id) => ({ time: now, id, event: "Marked reviewed" }));
  return [...completed, ...changes.sort((a, b) => b.time - a.time)];
}

export function series(level: Level) {
  const { occupied, capacity } = summarize(floor(level));
  return [...scenario[level].counts, occupied].map((count, i) => ({
    count,
    percent: Math.round((count * 100) / capacity),
    time: i === scenario[level].counts.length ? now : (i + 6) * 60,
  }));
}

// Resolve deep links against the fixed catalogue before using them in the UI.
export function initialView(query: string) {
  const params = new URLSearchParams(query);
  const requested = params.get("space")?.toUpperCase();
  const space = levels
    .flatMap((level) => floor(level))
    .find((s) => s.id === requested);
  const level =
    space?.level ?? levels.find((l) => String(l) === params.get("level")) ?? 2;
  return {
    level,
    space: space?.id ?? "",
    analysis: !space && params.get("view") === "occupancy",
  };
}
