package es.us.dp1.L5_5_26_27.cluedo.achievement;

import es.us.dp1.L5_5_26_27.cluedo.model.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "achievements")
public class Achievement extends BaseEntity {

    public enum Metric { GAMES_PLAYED, GAMES_WON }

    @NotBlank
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Column(nullable = false)
    private String description;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Metric metric;

    @NotNull
    @Positive
    @Column(nullable = false)
    private Integer threshold;
}
