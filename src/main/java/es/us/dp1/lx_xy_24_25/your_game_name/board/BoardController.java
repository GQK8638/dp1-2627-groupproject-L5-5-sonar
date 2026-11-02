package es.us.dp1.lx_xy_24_25.your_game_name.board;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.user.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/games/{gameId}/board")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Board", description = "Endpoints de gestión de tablero y movimiento de jugadores")
public class BoardController {

	private final BoardService boardService;
	private final GameRepository gameRepository;
	private final UserService userService;

	public BoardController(BoardService boardService, GameRepository gameRepository, UserService userService) {
		this.boardService = boardService;
		this.gameRepository = gameRepository;
		this.userService = userService;
	}

	@GetMapping("/reachable")
	@Operation(summary = "Obtener casillas alcanzables según la tirada de dados para el jugador autenticado")
	public ResponseEntity<List<ReachableBoxDto>> getReachable(
			@PathVariable String gameId,
			@RequestParam int diceRoll) {
		Game game = findGameByIdOrCode(gameId);
		Player player = findCurrentPlayerInGame(game);

		List<Box> boxes = boardService.getReachableBoxes(player, diceRoll);
		List<ReachableBoxDto> dtoList = boxes.stream()
				.map(b -> new ReachableBoxDto(b.getId(), b.getX(), b.getY(), b.getType(), b.getRoom()))
				.toList();

		return ResponseEntity.ok(dtoList);
	}

	@PostMapping("/move")
	@Operation(summary = "Realizar movimiento a una casilla objetivo")
	public ResponseEntity<MoveResponse> move(
			@PathVariable String gameId,
			@RequestBody @Valid MoveRequest request) {
		Game game = findGameByIdOrCode(gameId);
		Player player = findCurrentPlayerInGame(game);

		Box movedBox = boardService.movePlayer(player, request.targetBoxId(), request.diceRoll());
		MoveResponse response = new MoveResponse(
				movedBox.getId(),
				movedBox.getX(),
				movedBox.getY(),
				movedBox.getType(),
				movedBox.getRoom(),
				"Movimiento realizado con éxito");

		return ResponseEntity.ok(response);
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<Map<String, String>> handleIllegalArgumentException(IllegalArgumentException ex) {
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", ex.getMessage()));
	}

	private Game findGameByIdOrCode(String gameId) {
		if (gameId == null || gameId.isBlank()) {
			throw new IllegalArgumentException("Identificador de partida no válido");
		}
		try {
			Integer id = Integer.parseInt(gameId);
			return gameRepository.findById(id)
					.orElseGet(() -> gameRepository.findByCode(gameId)
							.orElseThrow(() -> new IllegalArgumentException("Partida no encontrada con id/código: " + gameId)));
		} catch (NumberFormatException e) {
			return gameRepository.findByCode(gameId)
					.orElseThrow(() -> new IllegalArgumentException("Partida no encontrada con código: " + gameId));
		}
	}

	private Player findCurrentPlayerInGame(Game game) {
		User currentUser = userService.findCurrentUser();
		return game.getPlayers().stream()
				.filter(p -> p.getUser() != null && p.getUser().getId().equals(currentUser.getId()))
				.findFirst()
				.orElseThrow(() -> new IllegalArgumentException("El usuario autenticado no participa en esta partida"));
	}
}

