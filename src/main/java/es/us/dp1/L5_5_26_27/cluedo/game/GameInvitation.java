package es.us.dp1.L5_5_26_27.cluedo.game;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import es.us.dp1.L5_5_26_27.cluedo.model.BaseEntity;
import es.us.dp1.L5_5_26_27.cluedo.user.User;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;

@Getter
@Entity
@Table(name = "game_invitations", uniqueConstraints = @UniqueConstraint(columnNames = {"game_id", "recipient_id"}))
public class GameInvitation extends BaseEntity {

    @ManyToOne(optional = false)
    @JoinColumn(name = "game_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Game game;

    @ManyToOne(optional = false)
    @JoinColumn(name = "recipient_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User recipient;

    protected GameInvitation() {}

    GameInvitation(Game game, User recipient) {
        this.game = game;
        this.recipient = recipient;
    }
}
