package es.us.dp1.lx_xy_24_25.your_game_name.accusation;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardLayout;
import es.us.dp1.lx_xy_24_25.your_game_name.card.CardService;
import es.us.dp1.lx_xy_24_25.your_game_name.card.GameCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.Solution;
import es.us.dp1.lx_xy_24_25.your_game_name.card.SolutionRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.Turn;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnService;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.user.UserService;

@Service
public class AccusationService {

	private final GameRepository gameRepository;
	private final PlayerRepository playerRepository;
	private final TurnRepository turnRepository;
	private final SolutionRepository solutionRepository;
	private final CardService cardService;
	private final UserService userService;
	private final TurnService turnService;

	public AccusationService(GameRepository gameRepository, PlayerRepository playerRepository,
			TurnRepository turnRepository, SolutionRepository solutionRepository, CardService cardService,
			UserService userService, TurnService turnService) {
		this.gameRepository = gameRepository;
		this.playerRepository = playerRepository;
		this.turnRepository = turnRepository;
		this.solutionRepository = solutionRepository;
		this.cardService = cardService;
		this.userService = userService;
		this.turnService = turnService;
	}

	@Transactional
	public AccusationResponse accuse(String code, AccusationRequest request) {
		Game game = gameRepository.findByCode(code.trim().toUpperCase())
				.orElseThrow(() -> new IllegalArgumentException("Partida no encontrada"));
		if (game.getStatus() != GameStatus.STARTED) {
			throw new IllegalArgumentException("La partida no está en curso");
		}

		User currentUser = userService.findCurrentUser();
		Player player = playerRepository.findByGameAndUser(game, currentUser)
				.orElseThrow(() -> new IllegalArgumentException("No perteneces a esta partida"));
		if (player.isEliminated()) {
			throw new IllegalArgumentException("El jugador eliminado no puede acusar");
		}

		Turn turn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow(() -> new IllegalArgumentException("No hay un turno activo"));
		if (!turn.getPlayer().getId().equals(player.getId())) {
			throw new IllegalArgumentException("No es tu turno");
		}
		turnService.validateAction(turn);
		if (!BoardLayout.isInAccusationRoom(player.getCurrentBox())) {
			throw new IllegalArgumentException("Solo puedes acusar desde la casilla central");
		}

		Solution solution = solutionRepository.findByGame(game)
				.orElseThrow(() -> new IllegalArgumentException("La solución no está preparada"));
		boolean correct = solution.getCharacterSolution() == request.character()
				&& solution.getWeaponSolution() == request.weapon()
				&& solution.getRoomSolution() == request.room();

		if (correct) {
			player.setEliminated(false);
			game.setWinner(player);
			game.setStatus(GameStatus.ENDED);
			turn.setStatus(TurnStatus.FINISHED);
			turnRepository.save(turn);
			gameRepository.save(game);
			return new AccusationResponse(true, game.getStatus(), player, List.of());
		}

		List<GameCard> revealed = cardService.getHiddenCardsMatching(game, request.character(), request.weapon(),
				request.room());
		player.setEliminated(true);
		playerRepository.save(player);
		turnService.finishTurn(turn.getId());
		return new AccusationResponse(false, game.getStatus(), null, revealed);
	}
}
