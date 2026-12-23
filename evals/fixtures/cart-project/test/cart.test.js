import test from "node:test";
import assert from "node:assert/strict";
import { createCart } from "../src/cart.js";

test("a cart starts empty", () => {
  assert.deepEqual(createCart().items(), []);
});
