package es.us.dp1.lx_xy_24_25.your_game_name.card;

import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@DiscriminatorValue("WEAPON")
public class WeaponCard extends GameCard {

	@NotNull
	@Enumerated(EnumType.STRING)
	@Column(name = "weapon_type")
	private WeaponType weapon;

	public WeaponCard(WeaponType weapon) {
		this.weapon = weapon;
	}

}
