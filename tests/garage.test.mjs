import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import {
  activity,
  clock,
  floor,
  levels,
  now,
  series,
  summarize,
} from "../src/garage.ts";

test("Each level has 40 distinct spaces and reliable activity times", () => {
  const garage = levels.flatMap((level) => floor(level));
  assert.equal(new Set(garage.map((s) => s.id)).size, 120);
  const { capacity, open, occupied, queue } = summarize(garage);
  assert.deepEqual([capacity, open, occupied, queue.length], [120, 35, 85, 7]);
  for (const space of garage) {
    assert.ok(space.since <= now);
    if (space.start != null) {
      assert.ok(space.start >= space.since && space.start <= now);
      assert.equal(space.end - space.start, 60);
    }
    if (space.status === "paid") assert.ok(space.end > now);
    if (space.status === "open") assert.equal(space.start, undefined);
    if (space.status === "review")
      assert.ok(space.end < now || space.start === undefined);
  }
});

test("The driver, review queue and activity feed agree at 2:18 PM", () => {
  const spaces = floor(2);
  const paid = spaces.find((s) => s.id === "B12");
  assert.equal(clock(paid.start), "2:15 PM");
  assert.equal(clock(paid.end), "3:15 PM");
  const { percentage, queue } = summarize(spaces);
  assert.equal(percentage, 75);
  assert.deepEqual(
    queue.map((s) => s.id),
    ["B14", "B07", "B32", "B26"],
  );
  assert.equal(clock(queue[0].end), "2:00 PM");
  assert.deepEqual(activity(spaces, [])[0], {
    id: "B12",
    time: paid.start,
    event: "Session started",
  });
});

test("Reviewing a space never changes occupancy or its payment record", () => {
  for (const level of levels) {
    const original = summarize(floor(level));
    const ids = original.queue.map((s) => s.id);
    const spaces = floor(level, ids);
    const after = summarize(spaces);
    assert.equal(after.queue.length, 0);
    assert.equal(original.percentage, after.percentage);
    assert.equal(
      spaces.filter((s) => s.status === "reviewed").length,
      ids.length,
    );
    for (const alert of original.queue) {
      assert.deepEqual(
        spaces.find((s) => s.id === alert.id),
        { ...alert, status: "reviewed" },
      );
    }
    assert.equal(activity(spaces, ids)[0].event, "Marked reviewed");
    assert.deepEqual(summarize(floor(level)), original);
  }
});

test("The last chart value matches the current floor on each level", () => {
  for (const level of levels) {
    const samples = series(level);
    const summary = summarize(floor(level));
    assert.equal(samples.at(-1).count, summary.occupied);
    assert.equal(samples.at(-1).percent, summary.percentage);
    assert.equal(samples.at(-1).time, now);
    assert.ok(
      samples.every(
        (s, i) =>
          s.percent >= 0 &&
          s.percent <= 100 &&
          (!i || s.time > samples[i - 1].time),
      ),
    );
  }
  assert.equal(clock(0), "12:00 AM");
  assert.equal(clock(12 * 60), "12:00 PM");
});

test("Hosting serves the isolated console build only", () => {
  const config = JSON.parse(readFileSync("firebase.json", "utf8"));
  assert.deepEqual(Object.keys(config), ["hosting"]);
  assert.equal(config.hosting.site, "theory-parking");
  assert.equal(config.hosting.public, "dist");
  const csp = config.hosting.headers
    .flatMap((set) => set.headers)
    .find((h) => h.key === "Content-Security-Policy");
  assert.match(csp.value, /connect-src 'none'/);
  assert.doesNotMatch(csp.value, /unsafe-inline|unsafe-eval/);
});
