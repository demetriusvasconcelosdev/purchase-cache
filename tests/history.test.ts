import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileStore } from "../src/infrastructure/file.ts";
import { history } from "../src/application/history.ts";
import { lifetime } from "../src/domain/history.ts";
const offline = async () => {
  throw Error("offline");
};
const rows = [{ id: "a", cents: 23 }];
test("file survives a restart up to the exact boundary", async (t) => {
  const dir = mkdtempSync(tmpdir() + "/history-");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const store = fileStore(dir + "/data");
  assert.deepEqual(history(store).load(), []);
  await history(store, () => 0).refresh(async () => rows);
  assert.deepEqual(
    await history(store, () => lifetime - 1).refresh(offline),
    rows,
  );
  await assert.rejects(
    history(store, () => lifetime).refresh(offline),
    /unavailable/,
  );
  assert.equal(store.read(), null);
});
test("corrupt, unreadable and future snapshots are evicted", () => {
  for (const read of [
    () => "{",
    () => {
      throw Error();
    },
    () => JSON.stringify({ savedAt: 1, items: rows }),
  ]) {
    let cleared = false;
    assert.deepEqual(
      history(
        {
          read,
          replace() {},
          clear() {
            cleared = true;
          },
        },
        () => 0,
      ).load(),
      [],
    );
    assert.ok(cleared);
  }
});
test("a valid empty result differs from a miss and write failure propagates", async () => {
  const cache = history(
    {
      read: () => JSON.stringify({ savedAt: 0, items: [] }),
      replace() {
        throw Error("storage full");
      },
      clear() {},
    },
    () => 0,
  );
  assert.deepEqual(await cache.refresh(offline), []);
  await assert.rejects(
    cache.refresh(async () => rows),
    /storage full/,
  );
  assert.throws(() => cache.save([{ id: "b", cents: -1 }]), TypeError);
});
