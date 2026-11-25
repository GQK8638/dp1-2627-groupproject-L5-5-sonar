package es.us.dp1.L5_5_26_27.cluedo.notebook;

import jakarta.validation.constraints.NotNull;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Nuevo valor para una marca de la libreta")
public record NotebookMarkUpdateRequest(
		@Schema(description = "Estado de la anotación del jugador", example = "QUESTION", requiredMode = Schema.RequiredMode.REQUIRED)
		@NotNull NotebookMarkValue value) {
}
