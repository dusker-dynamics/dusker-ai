import assert from "node:assert/strict";
import test from "node:test";
import { getPickAndSortFrame, sortItems, sortLoopDuration } from "./pick-and-sort.ts";

test("arm joints remain connected throughout the complete loop", () => {
  for (let time = 0; time < sortLoopDuration; time += 8) {
    const { shoulder, elbow, wrist } = getPickAndSortFrame(time);
    assert.ok(Math.abs(Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y) - 120) < 0.001);
    assert.ok(Math.abs(Math.hypot(wrist.x - elbow.x, wrist.y - elbow.y) - 118) < 0.001);
  }
});

test("every ball is grasped, carried, dropped into its own bin, then released", () => {
  for (let index = 0; index < sortItems.length; index++) {
    const start = index * 2400;
    const reach = getPickAndSortFrame(start + 2400 * 0.2);
    assert.equal(reach.wrist.x, sortItems[index].sourceX);
    assert.equal(reach.wrist.y + 25, 215);
    const carry = getPickAndSortFrame(start + 2400 * 0.5);
    assert.equal(carry.carried, true);
    assert.equal(carry.phase, 2);
    assert.equal(carry.balls[index].tray, 0);
    assert.equal(carry.balls[index].bin, 0);
    assert.equal(carry.jaw, 8);
    const drop = getPickAndSortFrame(start + 2400 * 0.76);
    assert.equal(drop.carried, false);
    assert.equal(drop.wrist.x, sortItems[index].binX);
    assert.equal(drop.balls[index].falling, true);
    assert.equal(drop.phase, 3);
    const placed = getPickAndSortFrame(start + 2400 * 0.9);
    assert.equal(placed.balls[index].bin, 1);
    assert.equal(placed.balls[index].y, 237);
    assert.equal(placed.jaw, 15);
  }
});

test("loop boundary has no positional or opacity jump", () => {
  const before = getPickAndSortFrame(sortLoopDuration - 0.001);
  const after = getPickAndSortFrame(0);
  assert.deepEqual(before.wrist, after.wrist);
  for (let index = 0; index < sortItems.length; index++) {
    assert.ok(Math.abs(before.balls[index].tray - after.balls[index].tray) < 0.0001);
    assert.ok(Math.abs(before.balls[index].bin - after.balls[index].bin) < 0.0001);
  }
});
