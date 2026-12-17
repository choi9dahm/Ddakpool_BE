import assert from "node:assert/strict";
import { decodeCursor, encodeCursor } from "../jobService.js";

assert.deepEqual(decodeCursor(encodeCursor({ offset: 40 })), { offset: 40 });
assert.deepEqual(decodeCursor("깨진값"), { offset: 0 });
assert.deepEqual(decodeCursor(undefined), { offset: 0 });

console.log("jobsCursor.check.ts: OK (3 assertions)");
