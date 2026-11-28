package es.us.dp1.L5_5_26_27.cluedo.game;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import es.us.dp1.L5_5_26_27.cluedo.user.User;

interface GameInvitationRepository extends JpaRepository<GameInvitation, Integer> {

    @Query("""
            select new es.us.dp1.L5_5_26_27.cluedo.game.GameInvitationResponse(
                i.id, i.game.code, i.game.name, i.game.host.username)
            from GameInvitation i where i.recipient = :recipient order by i.id desc
            """)
    List<GameInvitationResponse> findReceived(User recipient);

    @Query("select i.game.code from GameInvitation i where i.id = :id and i.recipient = :recipient")
    Optional<String> findGameCode(Integer id, User recipient);

    @Modifying
    @Query("delete from GameInvitation i where i.id = :id and i.recipient = :recipient")
    int removeReceived(Integer id, User recipient);

    @Modifying
    @Query("delete from GameInvitation i where i.game = :game and i.recipient = :recipient")
    void removeForPlayer(Game game, User recipient);
}
