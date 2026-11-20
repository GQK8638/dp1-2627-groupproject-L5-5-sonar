package es.us.dp1.L5_5_26_27.cluedo.suggestion;

import es.us.dp1.L5_5_26_27.cluedo.board.RoomType;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.weapon.WeaponType;
import jakarta.validation.constraints.NotNull;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Personaje, arma y habitación que componen una sugerencia")
public record SuggestionRequest(
		@io.swagger.v3.oas.annotations.media.Schema(description = "Personaje mencionado", example = "AMAPOLA")
		@NotNull CharacterType character,
		@io.swagger.v3.oas.annotations.media.Schema(description = "Arma mencionada", example = "CANDELABRO")
		@NotNull WeaponType weapon,
		@io.swagger.v3.oas.annotations.media.Schema(description = "Habitación; la aplicación la contrasta con la ubicación del jugador", example = "KITCHEN")
		RoomType room) {
}

