export default function FriendshipPanel({ friendships, username, busy, onAccept, onReject, onRemove }) {
    const received = friendships.filter((item) => item.status === "PENDING" && item.recipient === username);
    const friends = friendships.filter((item) => item.status === "ACCEPTED");

    return (
        <>
            <details className="community-invitations">
                <summary>Solicitudes recibidas ({received.length})</summary>
                {received.length === 0 ? <p>No tienes solicitudes pendientes.</p> : (
                    <ul>
                        {received.map((item) => (
                            <li key={item.id}>
                                <span>{item.sender}</span>
                                <button type="button" className="community-add-friend" disabled={busy}
                                    aria-label={`Aceptar solicitud de ${item.sender}`} onClick={() => onAccept(item)}>
                                    Aceptar
                                </button>
                                <button type="button" className="community-add-friend" disabled={busy}
                                    aria-label={`Rechazar solicitud de ${item.sender}`} onClick={() => onReject(item)}>
                                    Rechazar
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </details>
            <details className="community-invitations">
                <summary>Mis amigos ({friends.length})</summary>
                {friends.length === 0 ? <p>Todavía no tienes amigos.</p> : (
                    <ul>
                        {friends.map((item) => {
                            const name = item.sender === username ? item.recipient : item.sender;
                            return (
                                <li key={item.id}>
                                    <span>{name}</span>
                                    <button type="button" className="community-add-friend" disabled={busy}
                                        aria-label={`Eliminar amistad con ${name}`} onClick={() => onRemove(item, name)}>
                                        Eliminar amistad
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </details>
        </>
    );
}
