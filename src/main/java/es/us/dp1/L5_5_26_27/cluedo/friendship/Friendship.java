package es.us.dp1.L5_5_26_27.cluedo.friendship;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import es.us.dp1.L5_5_26_27.cluedo.model.BaseEntity;
import es.us.dp1.L5_5_26_27.cluedo.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.ManyToOne;
import lombok.Getter;

@Getter
@Entity
public class Friendship extends BaseEntity {

    public enum Status { PENDING, ACCEPTED }

    @ManyToOne(optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User sender;

    @ManyToOne(optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User recipient;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.PENDING;

    @Column(nullable = false, unique = true, updatable = false)
    private String pairKey;

    protected Friendship() {
    }

    public Friendship(User sender, User recipient) {
        this.sender = sender;
        this.recipient = recipient;
        // La misma pareja tiene la misma clave aunque se invite en sentido contrario.
        int first = Math.min(sender.getId(), recipient.getId());
        int second = Math.max(sender.getId(), recipient.getId());
        this.pairKey = first + ":" + second;
    }
}
