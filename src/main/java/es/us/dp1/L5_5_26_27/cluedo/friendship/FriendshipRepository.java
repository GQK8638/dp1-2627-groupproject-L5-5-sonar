package es.us.dp1.L5_5_26_27.cluedo.friendship;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import es.us.dp1.L5_5_26_27.cluedo.user.User;

public interface FriendshipRepository extends JpaRepository<Friendship, Integer> {

    List<Friendship> findBySenderOrRecipientOrderByIdDesc(User sender, User recipient);

    @Modifying
    @Query("update Friendship f set f.status = ACCEPTED where f.id = :id and f.recipient = :recipient and f.status = PENDING")
    int acceptPending(Integer id, User recipient);

    @Modifying
    @Query("delete from Friendship f where f.id = :id and f.recipient = :recipient and f.status = PENDING")
    int rejectPending(Integer id, User recipient);

    @Modifying
    @Query("delete from Friendship f where f.id = :id and f.status = ACCEPTED and (f.sender = :member or f.recipient = :member)")
    int removeAccepted(Integer id, User member);
}
