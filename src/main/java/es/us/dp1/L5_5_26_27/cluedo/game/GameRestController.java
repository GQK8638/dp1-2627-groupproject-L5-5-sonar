package es.us.dp1.L5_5_26_27.cluedo.game;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.player.Player;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/games")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Partidas", description = "Creación, acceso, participación y consulta de partidas de Cluedo")
class GameRestController {

	private final GameService gameService;

	@Autowired
	public GameRestController(GameService gameService) {
		this.gameService = gameService;
	}

	@Operation(summary = "Crear partida", description = "Crea una partida nueva para el jugador autenticado. El parámetro character selecciona su personaje.")
	@ApiResponses({
		@ApiResponse(responseCode = "201", description = "Partida creada"),
		@ApiResponse(responseCode = "400", description = "Datos inválidos o personaje no disponible"),
		@ApiResponse(responseCode = "401", description = "Falta autenticación válida")
	})
	@PostMapping
	public ResponseEntity<Game> create(@RequestBody @Valid Game game, @RequestParam CharacterType character) {
		Game created = gameService.createGame(game.getName(), game.getMaxPlayers(), character,
				game.getTurnDurationSeconds());
		return new ResponseEntity<>(created, HttpStatus.CREATED);
	}

	@Operation(summary = "Listar partidas activas", description = "Devuelve las partidas activas visibles para el usuario según sus permisos.")
	@GetMapping("/active")
	public ResponseEntity<java.util.List<ActiveGameResponse>> allGames() {
		return new ResponseEntity<>(gameService.getAllGamesForAdministration(), HttpStatus.OK);
	}

	@Operation(summary = "Consultar mi historial", description = "Devuelve el historial de partidas del usuario autenticado.")
	@GetMapping("/history")
	public ResponseEntity<java.util.List<GameHistoryResponse>> history() {
		return new ResponseEntity<>(gameService.getCurrentUserHistory(), HttpStatus.OK);
	}

	@Operation(summary = "Comprobar acceso a partida", description = "Valida el código de una partida antes de unirse y devuelve sus datos de acceso.")
	@GetMapping("{code}/join")
	public ResponseEntity<Game> validateAccess(@PathVariable("code") String code) {
		return new ResponseEntity<>(gameService.validateAccess(code), HttpStatus.OK);
	}

	@Operation(summary = "Unirse a una partida", description = "Añade al jugador autenticado a la partida indicada por su código.")
	@ApiResponses({
		@ApiResponse(responseCode = "201", description = "Jugador incorporado a la partida"),
		@ApiResponse(responseCode = "400", description = "No se puede unir (por ejemplo, partida llena o personaje no disponible)"),
		@ApiResponse(responseCode = "404", description = "No existe una partida con ese código")
	})
	@PostMapping("{code}/players")
	public ResponseEntity<Game> join(@PathVariable("code") String code, @RequestBody @Valid Player player) {
		Game game = gameService.joinGame(code, player.getCharacter());
		return new ResponseEntity<>(game, HttpStatus.CREATED);
	}

	@Operation(summary = "Consultar estado de partida", description = "Devuelve el estado visible de la partida para el jugador autenticado, incluida únicamente su propia mano.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Estado de partida visible para el jugador"),
		@ApiResponse(responseCode = "403", description = "El usuario no participa en la partida"),
		@ApiResponse(responseCode = "404", description = "Partida inexistente")
	})
	@GetMapping("{code}")
	public ResponseEntity<GameStateResponse> gameState(@PathVariable("code") String code) {
		return new ResponseEntity<>(gameService.getGameState(code), HttpStatus.OK);
	}

	@DeleteMapping("{code}/players/{playerId}")
	@Operation(summary = "Expulsar jugador", description = "Retira de la sala al jugador indicado. Solo está permitido según las reglas y permisos de la partida.")
	public ResponseEntity<Game> kick(@PathVariable("code") String code, @PathVariable("playerId") Integer playerId) {
		return new ResponseEntity<>(gameService.kickPlayer(code, playerId), HttpStatus.OK);
	}

	@Operation(summary = "Iniciar partida", description = "Inicia la partida indicada si se cumplen las condiciones del juego.")
	@PostMapping("{code}/start")
	public ResponseEntity<Game> start(@PathVariable("code") String code) {
		return new ResponseEntity<>(gameService.startGame(code), HttpStatus.OK);
	}

	@Operation(summary = "Renombrar partida", description = "Permite cambiar el nombre de una partida en espera. Cualquier jugador presente en la sala o un administrador pueden renombrarla con control de concurrencia optimista.")
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Nombre de la partida actualizado"),
		@ApiResponse(responseCode = "400", description = "Nombre inválido o duplicado"),
		@ApiResponse(responseCode = "403", description = "El usuario no pertenece a la partida ni es administrador"),
		@ApiResponse(responseCode = "404", description = "Partida inexistente o no está en espera"),
		@ApiResponse(responseCode = "409", description = "Conflicto concurrente: otro jugador modificó la partida al mismo tiempo")
	})
	@PutMapping({"{code}/name", "{code}"})
	public ResponseEntity<Game> rename(@PathVariable("code") String code, @RequestBody @Valid RenameGameRequest request) {
		return new ResponseEntity<>(gameService.renameGame(code, request.getName(), request.getVersion()), HttpStatus.OK);
	}

}
