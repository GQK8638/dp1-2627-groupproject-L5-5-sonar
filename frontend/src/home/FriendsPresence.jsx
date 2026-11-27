import { useEffect, useRef, useState } from "react";
import { FaUsers } from "react-icons/fa";
import { getFriendsPresence, PRESENCE_INTERVAL_MS } from "../services/community";

export default function FriendsPresence() {
    const [open, setOpen] = useState(false);
    const [friends, setFriends] = useState(null);
    const [error, setError] = useState(false);
    const trigger = useRef(null);

    useEffect(() => {
        const controller = new AbortController();
        let loading = false;

        async function refresh() {
            if (loading) return;
            loading = true;
            try {
                const result = await getFriendsPresence(controller.signal);
                if (!controller.signal.aborted) {
                    setFriends(result);
                    setError(false);
                }
            } catch {
                if (!controller.signal.aborted) setError(true);
            } finally {
                loading = false;
            }
        }

        refresh();
        const timer = window.setInterval(refresh, PRESENCE_INTERVAL_MS);
        return () => {
            controller.abort();
            window.clearInterval(timer);
        };
    }, [open]);

    function close() {
        setOpen(false);
        trigger.current.focus();
    }

    const count = friends && !error ? ` (${friends.filter(friend => friend.online).length})` : "";
    return (
        <div className="home-presence" onKeyDown={event => {
            if (open && event.key === "Escape") close();
        }}>
            <button className="home-presence-trigger" ref={trigger} type="button"
                aria-controls="home-friends-panel" aria-expanded={open} onClick={() => setOpen(!open)}>
                <FaUsers aria-hidden="true" /> Amigos en línea{count}
            </button>
            <section className="home-presence-panel" hidden={!open} id="home-friends-panel" aria-label="Mis amigos">
                <h2>Mis amigos</h2>
                {error ? <p role="alert">No se ha podido consultar la presencia de tus amigos.</p>
                    : friends === null ? <p>Cargando amistades…</p>
                    : friends.length === 0 ? <p>Todavía no tienes amigos.</p>
                    : <ul>{friends.map(friend => (
                        <li key={friend.username}>
                            <strong>{friend.username}</strong>
                            <span className={friend.online ? "home-friend-online" : undefined}>
                                {friend.online ? "En línea" : "Desconectado"}
                            </span>
                        </li>
                    ))}</ul>}
                <button type="button" onClick={close}>Cerrar</button>
            </section>
        </div>
    );
}
