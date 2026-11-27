package es.us.dp1.L5_5_26_27.cluedo.presence;

import java.time.Instant;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import es.us.dp1.L5_5_26_27.cluedo.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
class PresenceSession {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User player;

    private Instant onlineUntil;
    private Instant keepUntil;
    private boolean signedOut;

    protected PresenceSession() {}

    PresenceSession(String id, User player) {
        this.id = id;
        this.player = player;
    }

    void heartbeat(Instant now, Instant tokenExpiry) {
        if (!signedOut) {
            Instant deadline = now.plusSeconds(90);
            onlineUntil = deadline.isBefore(tokenExpiry) ? deadline : tokenExpiry;
            if (keepUntil == null || tokenExpiry.isAfter(keepUntil)) {
                keepUntil = tokenExpiry;
            }
        }
    }

    void signOut(Instant keepUntil) {
        signedOut = true;
        onlineUntil = null;
        this.keepUntil = keepUntil;
    }
}
