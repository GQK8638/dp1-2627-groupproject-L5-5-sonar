package es.us.dp1.L5_5_26_27.cluedo.suggestion;

import jakarta.validation.constraints.NotNull;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Carta que el jugador elige para refutar la sugerencia")
public record RefuteRequest(
		@Schema(description = "Identificador de la carta que se muestra", example = "12", requiredMode = Schema.RequiredMode.REQUIRED)
		@NotNull Integer cardId) {
}

