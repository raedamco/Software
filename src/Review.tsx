import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock3,
  CircleCheck,
  CircleParking,
  ReceiptText,
  Radio,
  RotateCcw,
  TicketCheck,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { now, clock, type Activity, type Space } from "./garage";

type ReviewProps = {
  queue: Space[];
  events: Activity[];
  select: (id: string) => void;
};

export function Queue({ queue, events, select }: ReviewProps) {
  return (
    <aside className="panel queue">
      <div className="panel-title">
        <h2>Review queue</h2>
        <span className="count">{queue.length}</span>
      </div>
      <div className="alerts">
        {queue.map((s) => (
          <button className="alert" key={s.id} onClick={() => select(s.id)}>
            <span className="flag">
              {s.end ? <Clock3 size={20} /> : <ReceiptText size={20} />}
            </span>
            <span>
              <b>Space {s.id}</b>
              <small>{s.reason}</small>
            </span>
            <time>{now - (s.end ?? s.since)} min</time>
            <ChevronRight size={16} />
          </button>
        ))}
        {!queue.length && (
          <div className="clear">
            <CircleCheck size={32} />
            <b>All spaces reviewed</b>
            <span>No more checks on this level.</span>
          </div>
        )}
      </div>
      <div className="recent">
        <h3>Recent activity</h3>
        {events.slice(0, 3).map((e) => (
          <button key={e.id + e.event} onClick={() => select(e.id)}>
            <span>{e.id}</span>
            {e.event}
            <time>{clock(e.time)}</time>
          </button>
        ))}
      </div>
    </aside>
  );
}

type DetailProps = { space: Space; back: () => void; resolve: () => void };
export function Details({ space, back, resolve }: DetailProps) {
  const { id, status, since, start, end, reason } = space;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 980px)");
    if (m.matches) title.current?.scrollIntoView({ block: "center" });
    title.current?.focus({ preventScroll: true });
  }, [id]);
  const paid = status === "paid";
  const open = status === "open";
  const reviewed = status === "reviewed";
  const flagged = status === "review";
  const Icon = paid
    ? TicketCheck
    : open
      ? CircleParking
      : reviewed
        ? CircleCheck
        : TriangleAlert;
  return (
    <aside className="panel details">
      <div className="panel-title">
        <button className="back" onClick={back}>
          <ArrowLeft size={17} />
          Review queue
        </button>
      </div>
      <div className="detail-body" key={id}>
        <div className="space-title">
          <h2 ref={title} tabIndex={-1}>
            Space {id}
          </h2>
          <span className={status}>
            <Icon size={14} />
            {paid ? "Paid" : open ? "Open" : reviewed ? "Reviewed" : "Review"}
          </span>
        </div>
        <p className="description">
          {paid
            ? `Valid for another ${end! - now} minutes.`
            : open
              ? "Available for hourly parking."
              : reason === "No session"
                ? `Occupied for ${now - since} minutes without a session.`
                : `Session expired ${now - end!} minutes ago.`}
        </p>
        <dl>
          <div>
            <dt>Sensor</dt>
            <dd>
              <Radio size={16} />
              {open ? "Vacant" : "Occupied"}
            </dd>
          </div>
          <div>
            <dt>Rate</dt>
            <dd>$2.00 / hr</dd>
          </div>
          <div>
            <dt>Payment</dt>
            <dd>{open ? "—" : start ? "$2.00" : "No session"}</dd>
          </div>
        </dl>
        <h3>Space activity</h3>
        <ol className="timeline">
          <li>
            {open ? "Vehicle departed" : "Vehicle detected"}
            <time>{clock(since)}</time>
          </li>
          {start && (
            <li>
              Session started<time>{clock(start)}</time>
            </li>
          )}
          {end && (
            <li>
              {paid ? "Paid until" : "Session expired"}
              <time>{clock(end)}</time>
            </li>
          )}
          {reviewed && (
            <li>
              Marked reviewed<time>{clock(now)}</time>
            </li>
          )}
        </ol>
        {(flagged || reviewed) && (
          <button
            className={flagged ? "action" : "undo"}
            id={flagged ? "resolve" : "undo"}
            onClick={resolve}
          >
            {flagged ? (
              <>
                <Check size={17} />
                Mark reviewed
              </>
            ) : (
              <>
                <RotateCcw size={16} />
                Reopen review
              </>
            )}
          </button>
        )}
      </div>
    </aside>
  );
}
