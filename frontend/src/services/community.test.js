import { http, HttpResponse } from "msw";
import { afterEach, expect, test } from "vitest";
import { server } from "../mocks/server";
import { sendPresence } from "./community";

afterEach(() => localStorage.removeItem("user"));

test.each([
    [null, 0],
    ["sesion-caducada", 1],
])("limits refresh requests after a rejected heartbeat", async (refreshToken, expectedRequests) => {
    localStorage.setItem("user", JSON.stringify({ username: "BYP5449", refreshToken }));
    let requests = 0;
    server.use(
        http.put("*/api/v1/community/presence", () => new HttpResponse(null, { status: 401 })),
        http.post("*/api/v1/auth/refreshtoken", () => {
            requests++;
            return new HttpResponse(null, { status: requests === 1 ? 401 : 400 });
        }),
    );
    await expect(sendPresence()).rejects.toMatchObject({ response: { status: 401 } });
    expect(requests).toBe(expectedRequests);
});
