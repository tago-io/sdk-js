import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";

import { Resources } from "../../src/modules.ts";

const PROFILE_ID = "6125a6a1d4c8a300120a1234";
const TOKEN_ID = "0f6d2a4e-7b1c-4d3a-9e8f-1a2b3c4d5e6f";

let lastSearchParams: URLSearchParams | null = null;
let lastDeletePath: string | null = null;

const handlers = [
  http.get(`https://api.tago.io/profile/${PROFILE_ID}/token`, ({ request }) => {
    lastSearchParams = new URL(request.url).searchParams;
    return HttpResponse.json({
      status: true,
      result: [
        {
          id: TOKEN_ID,
          token: TOKEN_ID,
          name: "Token #1",
          permission: "full",
          last_used_at: "2026-12-01T10:00:00.000Z",
        },
        { id: "1a2b3c4d-0000-4000-8000-000000000000", name: "Token #2", permission: "read", last_used_at: null },
      ],
    });
  }),
  http.post(`https://api.tago.io/profile/${PROFILE_ID}/token`, () => {
    return HttpResponse.json({
      status: true,
      result: {
        token: "tagop_example",
        id: TOKEN_ID,
        name: "API Access",
        profile: PROFILE_ID,
        permission: "full",
        origin: "api",
        created_by: "account-id",
        renew_count: 0,
        last_used_at: null,
        expire_time: "2027-03-01T00:00:00.000Z",
      },
    });
  }),
  http.delete(`https://api.tago.io/profile/${PROFILE_ID}/token/:tokenID`, ({ request }) => {
    lastDeletePath = new URL(request.url).pathname;
    return HttpResponse.json({ status: true, result: "Token Successfully Removed" });
  }),
];

describe("Resources profile tokens", () => {
  const server = setupServer(...handlers);

  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    lastSearchParams = null;
    lastDeletePath = null;
  });

  afterAll(() => {
    server.close();
  });

  test("tokenList asks for the id, name, token and permission by default", async () => {
    const resources = new Resources({ token: "test", region: "us-e1" });

    await resources.profiles.tokenList(PROFILE_ID);

    const fields = [...(lastSearchParams?.entries() ?? [])]
      .filter(([key]) => key.startsWith("fields"))
      .map(([, value]) => value);
    expect(fields).toEqual(["id", "name", "token", "permission"]);
  });

  test("tokenList parses last_used_at as a Date", async () => {
    const resources = new Resources({ token: "test", region: "us-e1" });

    const result = await resources.profiles.tokenList(PROFILE_ID);

    expect(result[0].id).toBe(TOKEN_ID);
    expect(result[0].last_used_at).toBeInstanceOf(Date);
    expect((result[0].last_used_at as Date).toISOString()).toBe("2026-12-01T10:00:00.000Z");
    expect(result[1].last_used_at).toBeNull();
  });

  test("tokenCreate parses expire_time as a Date", async () => {
    const resources = new Resources({ token: "test", region: "us-e1" });

    const result = await resources.profiles.tokenCreate(PROFILE_ID, {
      name: "API Access",
      permission: "full",
      email: "user@example.com",
      password: "password",
    });

    expect(result.id).toBe(TOKEN_ID);
    expect(result.expire_time).toBeInstanceOf(Date);
    expect(result.expire_time?.toISOString()).toBe("2027-03-01T00:00:00.000Z");
  });

  test("tokenDelete sends the token id in the path", async () => {
    const resources = new Resources({ token: "test", region: "us-e1" });

    const result = await resources.profiles.tokenDelete(PROFILE_ID, TOKEN_ID);

    expect(lastDeletePath).toBe(`/profile/${PROFILE_ID}/token/${TOKEN_ID}`);
    expect(result).toBe("Token Successfully Removed");
  });
});
