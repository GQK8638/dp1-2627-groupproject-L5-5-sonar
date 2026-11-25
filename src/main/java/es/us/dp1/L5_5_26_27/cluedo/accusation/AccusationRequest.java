package es.us.dp1.L5_5_26_27.cluedo.accusation;

import es.us.dp1.L5_5_26_27.cluedo.board.RoomType;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.weapon.WeaponType;
import jakarta.validation.constraints.NotNull;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Combinación que el jugador propone como solución del misterio")
public record AccusationRequest(
		@io.swagger.v3.oas.annotations.media.Schema(description = "Personaje acusado", example = "AMAPOLA")
		@NotNull CharacterType character,
		@io.swagger.v3.oas.annotations.media.Schema(description = "Arma propuesta", example = "CANDELABRO")
		@NotNull WeaponType weapon,
		@io.swagger.v3.oas.annotations.media.Schema(description = "Habitación propuesta", example = "KITCHEN")
		@NotNull RoomType room) {
}
