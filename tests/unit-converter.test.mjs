import test from "node:test";
import assert from "node:assert/strict";
import { convert, parseValue, readHistory, saveConversion } from "../lib/unit-converter.ts";

const examples = [
  ["length","mm","cm",350,35], ["length","in","mm",1,25.4], ["length","ft","m",1,.3048],
  ["area","m²","ft²",1,10.76391041671], ["area","m²","평",84,25.41],
  ["mass","lb","kg",1,.45359237], ["volume","US gal","L",1,3.785411784], ["volume","UK gal","L",1,4.54609],
  ["temperature","°C","°F",0,32], ["temperature","°C","°F",-40,-40], ["temperature","K","°C",0,-273.15],
  ["speed","km/h","mph",100,62.1371192237], ["duration","h","s",1,3600],
  ["data","KB","B",1,1000], ["data","KiB","B",1,1024],
];
for (const [category, from, to, input, expected] of examples) {
  test(`${input} ${from} to ${to} and back`, () => {
    const result = convert(category, from, to, input);
    assert.notEqual(result, null);
    assert.ok(Math.abs(result - expected) < 1e-9);
    const restored = convert(category, to, from, result);
    assert.notEqual(restored, null);
    assert.ok(Math.abs(restored - input) < 1e-9);
  });
}
test("localized decimals and invalid or extreme inputs", () => {
  assert.equal(parseValue("１,５e2"), 150);
  assert.ok(Number.isNaN(parseValue("")));
  assert.equal(convert("length","mm","cm",-1), null);
  assert.equal(convert("temperature","°F","K",-460), null);
  assert.equal(convert("data","TiB","B",Number.MAX_VALUE), null);
  assert.ok(convert("length","mm","cm",1e-300) > 0);
});
test("history limits, deduplicates, and tolerates corrupt storage", () => {
  const entry = { category:"length", from:"mm", to:"cm", timestamp:"2026-12-12T00:00:00Z", value:0 };
  let history = [];
  for (let value = 0; value < 60; value++) history = saveConversion(history, {...entry,value});
  assert.equal(history.length, 50);
  assert.deepEqual(readHistory(JSON.stringify(history)), history);
  assert.deepEqual(readHistory("[null,{}]"), []);
  assert.deepEqual(readHistory("broken"), []);
  assert.equal(saveConversion(history, {...entry,value:20}).filter(item => item.value === 20).length, 1);
});
