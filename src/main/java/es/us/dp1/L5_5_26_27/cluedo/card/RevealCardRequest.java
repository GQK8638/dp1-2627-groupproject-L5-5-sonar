package es.us.dp1.L5_5_26_27.cluedo.card;

import jakarta.validation.constraints.NotNull;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Carta que se revela para resolver la acción pendiente")
public record RevealCardRequest(
		@Schema(description = "Identificador de la carta a revelar", example = "12", requiredMode = Schema.RequiredMode.REQUIRED)
		@NotNull Integer cardId) {
}
