package es.us.dp1.L5_5_26_27.cluedo.presence;

import java.time.Instant;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.L5_5_26_27.cluedo.configuration.jwt.JwtSession;
import es.us.dp1.L5_5_26_27.cluedo.user.User;
import es.us.dp1.L5_5_26_27.cluedo.user.UserRepository;

@Service
@Transactional
public class PresenceService {

    private final PresenceRepository sessions;
    private final UserRepository users;
    private final long tokenLifetimeMs;

    public PresenceService(PresenceRepository sessions, UserRepository users,
                           @Value("${dp1.game.app.jwtExpirationMs}") long tokenLifetimeMs) {
        this.sessions = sessions;
        this.users = users;
        this.tokenLifetimeMs = tokenLifetimeMs;
    }

    public void heartbeat(Integer playerId, JwtSession session) {
        PresenceSession presence = findSession(playerId, session.id());
        presence.heartbeat(Instant.now(), session.expiresAt());
        sessions.save(presence);
    }

    public void signOut(Integer playerId, JwtSession session) {
        // Una señal que llegue después del cierre no debe reactivar esa sesión.
        PresenceSession presence = findSession(playerId, session.id());
        presence.signOut(Instant.now().plusMillis(tokenLifetimeMs));
        sessions.save(presence);
    }

    private PresenceSession findSession(Integer playerId, String sessionId) {
        // Dos pestañas con el mismo token pueden enviar su primera señal a la vez.
        User player = users.findLockedById(playerId).orElseThrow();
        return sessions.findById(sessionId).orElseGet(() -> new PresenceSession(sessionId, player));
    }

    @Transactional(readOnly = true)
    public List<FriendPresence> findFriends(Integer playerId) {
        return sessions.findFriends(playerId, Instant.now());
    }

    @Scheduled(fixedDelay = 3600000)
    public void cleanExpiredSessions() {
        sessions.deleteExpired(Instant.now());
    }
}
