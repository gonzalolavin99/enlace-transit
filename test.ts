import test from "node:test";
import assert from "node:assert/strict";
import { routes, time, stops } from "./network.ts";
test("wait, reverse and overnight services", () => {
  assert.equal(routes("Harbor", "Central", 301)[0][0].arrive, 328);
  assert.equal(routes("Summit", "Garden", 300)[0][0].arrive, 309);
  assert.equal(time(routes("Harbor", "Summit", 1439)[0][0].arrive), "00:27 +1");
  assert.deepEqual(routes("Harbor", "Park", 120), []);
  assert.deepEqual(routes("Harbor", "Pier", 1439), []);
});
test("four minutes minimum at Central", () => {
  const [a, b] = routes("Harbor", "Pier", 300)[0];
  assert.equal(a.arrive, 313);
  assert.equal(b.depart, 320);
  assert.equal(b.arrive, 335);
});
test("network invariants for every pair", () => {
  for (const a of Object.keys(stops))
    for (const b of Object.keys(stops))
      if (a !== b) {
        const paths = routes(a, b, 600);
        assert.ok(paths.length, a + " to " + b);
        let previous = 0;
        for (const p of paths) {
          assert.equal(p[0].from, a);
          assert.equal(p.at(-1)!.to, b);
          assert.ok(p.at(-1)!.arrive >= previous);
          previous = p.at(-1)!.arrive;
          if (p.length === 2) {
            assert.equal(p[0].to, p[1].from);
            assert.ok(p[1].depart >= p[0].arrive + 4);
          }
        }
      }
});
