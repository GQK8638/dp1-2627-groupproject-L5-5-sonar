package es.us.dp1.L5_5_26_27.cluedo.presence;

import java.time.Instant;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface PresenceRepository extends JpaRepository<PresenceSession, String> {

    @Query("""
            select new es.us.dp1.L5_5_26_27.cluedo.presence.FriendPresence(u.id, u.username,
                exists (select s.id from PresenceSession s where s.player = u and s.onlineUntil > :now))
            from User u where exists (
                select f.id from Friendship f where f.status = ACCEPTED and
                ((f.sender.id = :playerId and f.recipient = u) or (f.recipient.id = :playerId and f.sender = u)))
            order by u.username
            """)
    List<FriendPresence> findFriends(Integer playerId, Instant now);

    @Modifying
    @Query("delete from PresenceSession s where s.keepUntil <= :now")
    int deleteExpired(Instant now);
}
