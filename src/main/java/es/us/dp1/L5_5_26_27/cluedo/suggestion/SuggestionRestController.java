package es.us.dp1.L5_5_26_27.cluedo.suggestion;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/games")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Sugerencias", description = "Formulación, refutación y consulta de sugerencias durante una partida")
public class SuggestionRestController {

	private final SuggestionService suggestionService;

	public SuggestionRestController(SuggestionService suggestionService) {
		this.suggestionService = suggestionService;
	}

	@Operation(summary = "Formular sugerencia", description = "Propone personaje, arma y habitación para la partida. La habitación se determina por la ubicación actual del jugador.")
	@PostMapping("/{code}/suggestions")
	public ResponseEntity<SuggestionResponse> suggest(
			@PathVariable String code,
			@RequestBody @Valid SuggestionRequest request) {
		return ResponseEntity.ok(suggestionService.suggest(code, request));
	}

	@Operation(summary = "Refutar sugerencia", description = "Responde a una sugerencia mostrando una carta que la refuta, según las reglas de la partida.")
	@PostMapping("/{code}/suggestions/refute")
	public ResponseEntity<SuggestionResponse> refute(
			@PathVariable String code,
			@RequestBody @Valid RefuteRequest request) {
		return ResponseEntity.ok(suggestionService.refute(code, request));
	}

	@Operation(summary = "Hacer pregunta adicional", description = "Usa la acción de bonificación correspondiente para realizar una pregunta adicional.")
	@PostMapping("/{code}/suggestions/bonus-question")
	public ResponseEntity<SuggestionResponse> askExtraQuestion(
			@PathVariable String code,
			@RequestBody @Valid ExtraQuestionRequest request) {
		return ResponseEntity.ok(suggestionService.askExtraQuestion(code, request));
	}

	@Operation(summary = "Consultar carta mostrada", description = "Usa la carta de bonificación indicada para consultar la carta que se mostró al refutar una sugerencia.")
	@PostMapping("/{code}/suggestions/peek")
	public ResponseEntity<SuggestionResponse> peekAtShownCard(
			@PathVariable String code,
			@Parameter(description = "Identificador de la carta de bonificación usada", example = "3") @RequestParam Integer bonusCardId) {
		return ResponseEntity.ok(suggestionService.peekAtShownCard(code, bonusCardId));
	}

	@Operation(summary = "Pasar al siguiente jugador", description = "Indica que no se refuta la sugerencia. bonusCardId es opcional si se usa una carta de bonificación para esta acción.")
	@PostMapping("/{code}/suggestions/pass")
	public ResponseEntity<SuggestionResponse> pass(
			@PathVariable String code,
			@Parameter(description = "Carta de bonificación opcional para pasar", example = "3") @RequestParam(required = false) Integer bonusCardId) {
		return ResponseEntity.ok(suggestionService.pass(code, bonusCardId));
	}

	@Operation(summary = "Consultar sugerencia actual", description = "Devuelve la sugerencia que está siendo resuelta; responde 204 si no hay ninguna.")
	@GetMapping("/{code}/suggestions/current")
	public ResponseEntity<SuggestionResponse> getCurrentSuggestion(@PathVariable String code) {
		return suggestionService.getCurrentSuggestion(code)
				.map(ResponseEntity::ok)
				.orElseGet(() -> ResponseEntity.noContent().build());
	}

	@Operation(summary = "Listar cartas neutrales", description = "Lista las cartas neutrales disponibles para consultar en la partida.")
	@GetMapping("/{code}/suggestions/neutral-cards")
	public ResponseEntity<java.util.List<NeutralCardResponse>> getNeutralCards(@PathVariable String code) {
		return ResponseEntity.ok(suggestionService.getNeutralCards(code));
	}

	@Operation(summary = "Consultar carta neutral", description = "Consulta la carta neutral indicada si está disponible para el jugador.")
	@PostMapping("/{code}/suggestions/neutral-cards/{cardId}/consult")
	public ResponseEntity<NeutralCardResponse> consultNeutralCard(
			@PathVariable String code,
			@PathVariable Integer cardId) {
		return ResponseEntity.ok(suggestionService.consultNeutralCard(code, cardId));
	}
}
