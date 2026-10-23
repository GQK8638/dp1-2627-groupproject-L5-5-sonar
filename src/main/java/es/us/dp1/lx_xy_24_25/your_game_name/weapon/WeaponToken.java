package es.us.dp1.lx_xy_24_25.your_game_name.weapon;

import com.fasterxml.jackson.annotation.JsonIgnore;

import es.us.dp1.lx_xy_24_25.your_game_name.board.Box;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.model.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "weapon_tokens", uniqueConstraints = {
		@UniqueConstraint(columnNames = { "game_id", "weapon_type" })
})
public class WeaponToken extends BaseEntity {

	@NotNull
	@JsonIgnore
	@ManyToOne(optional = false)
	@JoinColumn(name = "game_id", nullable = false)
	private Game game;

	@NotNull
	@Enumerated(EnumType.STRING)
	@Column(name = "weapon_type", nullable = false)
	private WeaponType weapon;

	@ManyToOne
	@JoinColumn(name = "current_box_id")
	private Box currentBox;

}
