import { useEffect } from "react";
import { PRESENCE_INTERVAL_MS, sendPresence } from "../services/community";

export default function usePresenceHeartbeat(playerToken) {
    useEffect(() => {
        if (!playerToken) return;
        const controller = new AbortController();
        let sending = false;

        async function heartbeat() {
            if (sending) return;
            sending = true;
            try {
                await sendPresence(controller.signal);
            } catch {
                // Si se pierde la conexión, la siguiente señal vuelve a intentarlo.
            } finally {
                sending = false;
            }
        }

        heartbeat();
        const timer = window.setInterval(heartbeat, PRESENCE_INTERVAL_MS);
        window.addEventListener("online", heartbeat);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener("online", heartbeat);
            controller.abort();
        };
    }, [playerToken]);
}
