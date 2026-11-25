package es.us.dp1.L5_5_26_27.cluedo.friendship;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import es.us.dp1.L5_5_26_27.cluedo.user.User;

public interface FriendshipRepository extends JpaRepository<Friendship, Integer> {

    List<Friendship> findBySenderOrRecipientOrderByIdDesc(User sender, User recipient);
}
