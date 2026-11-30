import assert from "node:assert/strict";
import { test } from "node:test";
import { toE164 } from "../src/lib/messages";

test("phone numbers become international format for SMS/WhatsApp", () => {
  assert.equal(toE164("604-555-1234"), "+16045551234");
  assert.equal(toE164("(604) 555 1234"), "+16045551234");
  assert.equal(toE164("1 604 555 1234"), "+16045551234");
  assert.equal(toE164("+91 98765 43210"), "+919876543210");
  assert.equal(toE164("555-1234"), null);
  assert.equal(toE164(""), null);
  assert.equal(toE164(null), null);
});
