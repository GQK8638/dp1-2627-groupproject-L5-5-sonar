package es.us.dp1.lx_xy_24_25.your_game_name.game;

import java.util.List;
import java.util.Random;
import java.util.ArrayList;
import java.util.Collections;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardService;
import es.us.dp1.lx_xy_24_25.your_game_name.card.CardService;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCardRevealResponse;
import es.us.dp1.lx_xy_24_25.your_game_name.card.GameCard;
import es.us.dp1.lx_xy_24_25.your_game_name.exceptions.AccessDeniedException;
import es.us.dp1.lx_xy_24_25.your_game_name.exceptions.ResourceNotFoundException;
import es.us.dp1.lx_xy_24_25.your_game_name.notebook.NotebookService;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.suggestion.Suggestion;
import es.us.dp1.lx_xy_24_25.your_game_name.suggestion.SuggestionResponse;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.Turn;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.user.UserService;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponToken;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponTokenRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponTokenService;

@Service
public class GameService {

	private static final String CODE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
	private static final int CODE_LENGTH = 6;

	private final GameRepository gameRepository;
	private final PlayerRepository playerRepository;
	private final UserService userService;
	private final CardService cardService;
	private final NotebookService notebookService;
	private final WeaponTokenService weaponTokenService;
	private final WeaponTokenRepository weaponTokenRepository;
	private final BoardService boardService;
	private final TurnRepository turnRepository;
	private final Random random = new Random();

	@Autowired
	public GameService(
			GameRepository gameRepository,
			PlayerRepository playerRepository,
			UserService userService,
			CardService cardService,
			NotebookService notebookService,
			WeaponTokenService weaponTokenService,
			WeaponTokenRepository weaponTokenRepository,
			BoardService boardService,
			TurnRepository turnRepository) {
		this.gameRepository = gameRepository;
		this.playerRepository = playerRepository;
		this.userService = userService;
		this.cardService = cardService;
		this.notebookService = notebookService;
		this.weaponTokenService = weaponTokenService;
		this.weaponTokenRepository = weaponTokenRepository;
		this.boardService = boardService;
		this.turnRepository = turnRepository;
	}

	@Transactional
	public Game createGame(String name, Integer maxPlayers, CharacterType character) {
		String roomName = name == null ? "" : name.trim();
		if (roomName.length() < 3 || roomName.length() > 40) {
			throw new IllegalArgumentException("El nombre de la sala debe tener entre 3 y 40 caracteres");
		}
		if (maxPlayers == null || maxPlayers < 2 || maxPlayers > 6) {
			throw new IllegalArgumentException("El número de jugadores debe estar entre 2 y 6");
		}
		if (character == null) {
			throw new IllegalArgumentException("Debes elegir un personaje");
		}
		if (gameRepository.existsByNameIgnoreCaseAndStatus(roomName, GameStatus.WAITING)) {
			throw new IllegalArgumentException("Ya existe una partida activa con ese nombre");
		}

		User host = userService.findCurrentUser();

		Game game = new Game();
		game.setName(roomName);
		game.setMaxPlayers(maxPlayers);
		game.setStatus(GameStatus.WAITING);
		game.setCode(generateCode());
		game.setHost(host);
		gameRepository.save(game);

		Player hostPlayer = new Player();
		hostPlayer.setUser(host);
		hostPlayer.setGame(game);
		hostPlayer.setCharacter(character);
		playerRepository.save(hostPlayer);
		game.getPlayers().add(hostPlayer);

		return game;
	}

	@Transactional(readOnly = true)
	public Game validateAccess(String code) {
		Game game = findWaitingGame(code);
		User current = userService.findCurrentUser();

		if (playerRepository.findByGameAndUser(game, current).isPresent()) {
			throw new IllegalArgumentException("Ya estás en esta partida");
		}
		if (game.getPlayers().size() >= game.getMaxPlayers()) {
			throw new IllegalArgumentException("La partida está completa");
		}
		return game;
	}

	@Transactional
	public Game joinGame(String code, CharacterType character) {
		if (character == null) {
			throw new IllegalArgumentException("Debes elegir un personaje");
		}

		Game game = findWaitingGame(code);
		User current = userService.findCurrentUser();

		if (playerRepository.findByGameAndUser(game, current).isPresent()) {
			throw new IllegalArgumentException("Ya estás en esta partida");
		}
		if (game.getPlayers().size() >= game.getMaxPlayers()) {
			throw new IllegalArgumentException("La partida está completa");
		}
		// Última comprobación: otro jugador puede haber cogido el personaje mientras se
		// elegía.
		if (playerRepository.existsByGameAndCharacter(game, character)) {
			throw new IllegalArgumentException("Ese personaje ya ha sido elegido");
		}

		Player player = new Player();
		player.setUser(current);
		player.setGame(game);
		player.setCharacter(character);
		playerRepository.save(player);
		game.getPlayers().add(player);

		return game;
	}

	@Transactional(readOnly = true)
	public Game getLobby(String code) {
		Game game = findWaitingGame(code);
		User current = userService.findCurrentUser();

		if (playerRepository.findByGameAndUser(game, current).isEmpty()) {
			throw new AccessDeniedException("No perteneces a esta partida");
		}
		return game;
	}

	@Transactional(readOnly = true)
	public GameStateResponse getGameState(String code) {
		String normalizedCode = normalizeCode(code);
		Game game = gameRepository.findByCode(normalizedCode)
				.orElseThrow(() -> new ResourceNotFoundException("Partida", "código", normalizedCode));
		User current = userService.findCurrentUser();

		Player currentPlayer = playerRepository.findByGameAndUser(game, current)
				.orElseThrow(() -> new AccessDeniedException("No perteneces a esta partida"));

		Turn activeTurn = game.getStatus() == GameStatus.STARTED
				? turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
						.orElse(null)
				: null;

		List<WeaponToken> weaponTokens = game.getStatus() == GameStatus.STARTED
				? weaponTokenRepository.findByGameOrderByWeaponAsc(game)
				: List.of();

		List<GameCard> myHand = game.getStatus() == GameStatus.STARTED
				? cardService.getHandForPlayer(currentPlayer)
				: List.of();

		List<BonusCard> myBonusCards = game.getStatus() == GameStatus.STARTED
				? cardService.getBonusHandForPlayer(currentPlayer)
				: List.of();

		List<GameCard> faceUpCards = game.getStatus() == GameStatus.STARTED
				? cardService.getFaceUpCards(game)
				: List.of();

		Suggestion activeSuggestion = activeTurn != null ? activeTurn.getSuggestion() : null;
		SuggestionResponse activeSuggestionResponse = activeSuggestion != null
				? SuggestionResponse.from(activeSuggestion, current.getId())
				: null;

		List<BonusCardRevealResponse> pendingBonusReveals =
				game.getStatus() == GameStatus.STARTED
						? cardService.getPendingPublicReveals(game, currentPlayer)
						: List.of();
		List<BonusCardRevealResponse> publicBonusReveals =
				game.getStatus() == GameStatus.STARTED ? cardService.getPublicReveals(game) : List.of();

		return GameStateResponse.from(game, activeTurn, weaponTokens, myHand, myBonusCards, faceUpCards,
				activeSuggestionResponse, pendingBonusReveals, publicBonusReveals);

	}

	@Transactional
	public Game kickPlayer(String code, Integer playerId) {
		Game game = findWaitingGame(code);
		User current = userService.findCurrentUser();

		if (!game.getHost().getId().equals(current.getId())) {
			throw new AccessDeniedException("Solo el anfitrión puede expulsar jugadores");
		}

		Player player = playerRepository.findById(playerId)
				.orElseThrow(() -> new ResourceNotFoundException("Jugador", "id", playerId));
		if (player.getGame() == null || !game.getId().equals(player.getGame().getId())) {
			throw new ResourceNotFoundException("Jugador", "id", playerId);
		}
		if (player.getUser().getId().equals(current.getId())) {
			throw new IllegalArgumentException("El anfitrión no puede expulsarse a sí mismo");
		}

		game.getPlayers().remove(player);
		playerRepository.delete(player);
		return game;
	}

	@Transactional
	public Game startGame(String code) {
		Game game = findWaitingGame(code);
		User current = userService.findCurrentUser();

		if (!game.getHost().getId().equals(current.getId())) {
			throw new AccessDeniedException("Solo el anfitrión puede iniciar la partida");
		}
		if (game.getPlayers().size() < 2) {
			throw new IllegalArgumentException("Se necesitan al menos 2 jugadores para iniciar la partida");
		}

		List<Player> initialOrder = new ArrayList<>(game.getPlayers());
		Collections.shuffle(initialOrder, random);
		for (int i = 0; i < initialOrder.size(); i++) {
			Player player = initialOrder.get(i);
			player.setTurnOrder(i + 1);
			player.setInitialDiceResult(null);
			player.setInitialDiceOne(null);
			player.setInitialDiceTwo(null);
		}
		playerRepository.saveAll(initialOrder);
		game.setStatus(GameStatus.STARTED);
		boardService.createForGame(game);
		cardService.createAndDealCards(game);
		cardService.createBonusDeck(game);
		notebookService.initializeForGame(game);
		weaponTokenService.createForGame(game);

		return gameRepository.save(game);
	}

	private Game findWaitingGame(String code) {
		String normalized = normalizeCode(code);
		Game game = gameRepository.findByCode(normalized)
				.orElseThrow(() -> new ResourceNotFoundException("Partida", "código", normalized));
		if (game.getStatus() != GameStatus.WAITING) {
			throw new IllegalArgumentException("La partida ya ha comenzado");
		}
		return game;
	}

	private String normalizeCode(String code) {
		if (code == null || code.isBlank()) {
			throw new IllegalArgumentException("El código de la partida es obligatorio");
		}
		String normalized = code.trim().toUpperCase();
		if (normalized.startsWith("#")) {
			normalized = normalized.substring(1);
		}
		if (normalized.isBlank()) {
			throw new IllegalArgumentException("El código de la partida es obligatorio");
		}
		return normalized;
	}

	private String generateCode() {
		String code;
		do {
			StringBuilder builder = new StringBuilder();
			for (int i = 0; i < CODE_LENGTH; i++) {
				builder.append(CODE_CHARACTERS.charAt(random.nextInt(CODE_CHARACTERS.length())));
			}
			code = builder.toString();
		} while (gameRepository.existsByCode(code));
		return code;
	}

}
