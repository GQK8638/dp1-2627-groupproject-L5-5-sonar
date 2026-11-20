package es.us.dp1.L5_5_26_27.cluedo.boxMovement;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Datos necesarios para mover una ficha en el tablero")
public record MoveRequest(
		@Schema(description = "Identificador de la casilla de destino", example = "42", requiredMode = Schema.RequiredMode.REQUIRED)
		@NotNull(message = "targetBoxId es obligatorio") Integer targetBoxId,
		@Schema(description = "Resultado de la tirada usada para este movimiento", example = "6", minimum = "1")
		@Min(value = 1, message = "diceRoll debe ser al menos 1") int diceRoll) {
}
