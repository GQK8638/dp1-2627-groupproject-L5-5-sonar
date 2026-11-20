package es.us.dp1.L5_5_26_27.cluedo.accusation;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/games")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Acusaciones", description = "Resolución de la acusación final de una partida")
public class AccusationRestController {

	private final AccusationService accusationService;

	public AccusationRestController(AccusationService accusationService) {
		this.accusationService = accusationService;
	}

	@Operation(summary = "Presentar acusación", description = "Comprueba la combinación final de personaje, arma y habitación. La respuesta indica si la acusación fue correcta y el resultado de la partida.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Acusación procesada; el cuerpo informa si fue correcta y el resultado de la partida"),
		@ApiResponse(responseCode = "400", description = "Falta un campo obligatorio o la acción no está permitida en el estado actual"),
		@ApiResponse(responseCode = "403", description = "El usuario no puede actuar en esta partida"),
		@ApiResponse(responseCode = "404", description = "Partida inexistente")
	})
	@PostMapping("/{code}/accusations")
	public ResponseEntity<AccusationResponse> accuse(@PathVariable String code,
			@RequestBody @Valid AccusationRequest request) {
		return ResponseEntity.ok(accusationService.accuse(code, request));
	}
}
