import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";

import { Resources, RunUser } from "../../src/modules.ts";

const RUN_URL = "myapp.tago.run";

let lastBody: Record<string, unknown> | null = null;

const handlers = [
  http.post("https://api.tago.io/account/otp/:typeOTP/disable", async ({ request }) => {
    lastBody = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ status: true, result: "OTP disabled" });
  }),
  http.post(`https://api.tago.io/run/${RUN_URL}/otp/:typeOTP/disable`, async ({ request }) => {
    lastBody = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ status: true, result: "OTP disabled" });
  }),
];

describe("Second-factor disable", () => {
  const server = setupServer(...handlers);

  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    lastBody = null;
  });

  afterAll(() => {
    server.close();
  });

  test("Account.disableOTP sends pin_code in the body", async () => {
    const resources = new Resources({ token: "test", region: "us-e1" });

    await resources.account.disableOTP({ email: "user@example.com", password: "password" }, "sms", "123456");

    expect(lastBody).toEqual({ email: "user@example.com", password: "password", pin_code: "123456" });
  });

  test("RunUser.disableOTP sends pin_code in the body", async () => {
    const runUser = new RunUser({ token: "test", region: "us-e1" });

    await runUser.disableOTP(RUN_URL, { email: "user@example.com", password: "password" }, "email", "654321");

    expect(lastBody).toEqual({ email: "user@example.com", password: "password", pin_code: "654321" });
  });
});
