import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeChoices, encodeChoices } from "../src/answers.ts";

test("multi-choice round trips punctuation without PostgreSQL NUL delimiters", () => {
  const choices = ['a,b', 'say "hello"', 'a\nb', '日本語'];
  const encoded = encodeChoices(choices);
  assert.equal(encoded.includes('\u0000'), false);
  assert.deepEqual(decodeChoices(encoded), choices);
  assert.equal(encodeChoices([]), '');
  for (const invalid of ['{}', '[1]', 'null', 'one\u0000two']) assert.deepEqual(decodeChoices(invalid), []);
});
