import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { sendPresence } from "../services/community";
import usePresenceHeartbeat from "./usePresenceHeartbeat";

vi.mock("../services/community", () => ({ sendPresence: vi.fn(), PRESENCE_INTERVAL_MS: 30_000 }));

afterEach(() => vi.useRealTimers());

test("sends a heartbeat on login, retries and stops when the session ends", async () => {
    vi.useFakeTimers();
    sendPresence.mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    const { rerender } = renderHook(({ token }) => usePresenceHeartbeat(token), { initialProps: { token: null } });
    expect(sendPresence).not.toHaveBeenCalled();
    await act(async () => { rerender({ token: "sesion-nico" }); });
    expect(sendPresence).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
    expect(sendPresence).toHaveBeenCalledTimes(2);
    const [signal] = sendPresence.mock.lastCall;
    rerender({ token: null });
    expect(signal.aborted).toBe(true);
    await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
    expect(sendPresence).toHaveBeenCalledTimes(2);
});
