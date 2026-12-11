import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";

import { RunUser } from "../../src/modules.ts";

const RUN_URL = "myapp.tago.run";
const PASSKEY_ID = "0b8a2f6e-3c1d-4e5f-9a7b-1c2d3e4f5a6b";

const passkey = {
  id: PASSKEY_ID,
  name: "Laptop",
  host: RUN_URL,
  created_at: "2026-12-01T10:00:00.000Z",
  last_used_at: null,
};

let lastMethod: string | null = null;
let lastBody: Record<string, unknown> | null = null;

const handlers = [
  http.get(`https://api.tago.io/run/${RUN_URL}/passkeys`, () => {
    return HttpResponse.json({
      status: true,
      result: [passkey, { ...passkey, name: null, last_used_at: "2026-12-05T08:30:00.000Z" }],
    });
  }),
  http.put(`https://api.tago.io/run/${RUN_URL}/passkeys/${PASSKEY_ID}`, async ({ request }) => {
    lastMethod = request.method;
    lastBody = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ status: true, result: { ...passkey, name: lastBody.name } });
  }),
  http.delete(`https://api.tago.io/run/${RUN_URL}/passkeys/${PASSKEY_ID}`, async ({ request }) => {
    lastMethod = request.method;
    lastBody = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ status: true, result: "Passkey Successfully Removed" });
  }),
];

describe("RunUser passkeys", () => {
  const server = setupServer(...handlers);

  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    lastMethod = null;
    lastBody = null;
  });

  afterAll(() => {
    server.close();
  });

  test("passkeyList parses dates and keeps a null last_used_at", async () => {
    const runUser = new RunUser({ token: "test", region: "us-e1" });

    const result = await runUser.passkeyList(RUN_URL);

    expect(result).toHaveLength(2);
    expect(result[0].created_at).toEqual(new Date("2026-12-01T10:00:00.000Z"));
    expect(result[0].last_used_at).toBeNull();
    expect(result[1].name).toBeNull();
    expect(result[1].last_used_at).toEqual(new Date("2026-12-05T08:30:00.000Z"));
  });

  test("passkeyRename sends the name and returns the renamed passkey", async () => {
    const runUser = new RunUser({ token: "test", region: "us-e1" });

    const result = await runUser.passkeyRename(RUN_URL, PASSKEY_ID, "Phone");

    expect(lastMethod).toBe("PUT");
    expect(lastBody).toEqual({ name: "Phone" });
    expect(result.name).toBe("Phone");
    expect(result.created_at).toBeInstanceOf(Date);
  });

  test("passkeyDelete sends the password in the body", async () => {
    const runUser = new RunUser({ token: "test", region: "us-e1" });

    const result = await runUser.passkeyDelete(RUN_URL, PASSKEY_ID, "password");

    expect(lastMethod).toBe("DELETE");
    expect(lastBody).toEqual({ password: "password" });
    expect(result).toBe("Passkey Successfully Removed");
  });
});
