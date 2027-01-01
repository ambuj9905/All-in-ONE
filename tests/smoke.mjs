// Run against a LOCAL dev server with a throwaway database: npm test
import test from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.TEST_URL || "http://localhost:3000";
const post = (path, body) =>
  fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const order = {
  customer_name: "Test", email: "t@example.com", phone: "9999999999", address: "12 Test Street",
  city: "Delhi", state: "Delhi", pincode: "110001",
};

test("order below MOQ is rejected", async () => {
  const res = await post("/api/orders", { ...order, items: [{ id: 1, quantity: 1 }] });
  assert.equal(res.status, 400);
});

test("order page needs verification", async () => {
  const res = await post("/api/orders", { ...order, items: [{ id: 1, quantity: 5000 }] });
  const { order_number } = await res.json();
  const page = await (await fetch(`${BASE}/invoice/${order_number}`)).text();
  assert.match(page, /Verify your order/);
  const open = await (await fetch(`${BASE}/invoice/${order_number}?phone=9999999999`)).text();
  assert.doesNotMatch(open, /Verify your order/);
});

test("repeated wrong logins are blocked", async () => {
  let status = 0;
  for (let i = 0; i < 11; i++) status = (await post("/api/auth/login", { identifier: "x@example.com", password: "bad" })).status;
  assert.equal(status, 429);
});
