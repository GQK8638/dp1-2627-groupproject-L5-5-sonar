package es.us.dp1.L5_5_26_27.cluedo.suggestion;

import es.us.dp1.L5_5_26_27.cluedo.board.RoomType;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.weapon.WeaponType;
import jakarta.validation.constraints.NotNull;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Carta de bonificación y combinación para la pregunta adicional")
public record ExtraQuestionRequest(
		@io.swagger.v3.oas.annotations.media.Schema(description = "Identificador de la carta de bonificación usada", example = "3")
		@NotNull Integer bonusCardId,
		@io.swagger.v3.oas.annotations.media.Schema(description = "Personaje mencionado", example = "AMAPOLA")
		@NotNull CharacterType character,
		@io.swagger.v3.oas.annotations.media.Schema(description = "Arma mencionada", example = "CANDELABRO")
		@NotNull WeaponType weapon,
		@io.swagger.v3.oas.annotations.media.Schema(description = "Habitación por la que se pregunta", example = "KITCHEN")
		@NotNull RoomType room) {
}
