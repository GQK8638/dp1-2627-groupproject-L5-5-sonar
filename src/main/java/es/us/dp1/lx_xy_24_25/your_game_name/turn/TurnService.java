package es.us.dp1.lx_xy_24_25.your_game_name.turn;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Random;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardService;
import es.us.dp1.lx_xy_24_25.your_game_name.board.Box;
import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardLayout;
import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCardEffect;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCardResponse;
import es.us.dp1.lx_xy_24_25.your_game_name.card.CardService;
import es.us.dp1.lx_xy_24_25.your_game_name.exceptions.AccessDeniedException;
import es.us.dp1.lx_xy_24_25.your_game_name.exceptions.ResourceNotFoundException;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.user.UserService;

@Service
public class TurnService {

	private static final Duration TURN_DURATION = Duration.ofSeconds(60);

	private final TurnRepository turnRepository;
	private final PlayerRepository playerRepository;
	private final GameRepository gameRepository;
	private final UserService userService;
	private final BoardService boardService;
	private final CardService cardService;
	private final Random random = new Random();

	public TurnService(
			TurnRepository turnRepository,
			PlayerRepository playerRepository,
			GameRepository gameRepository,
			UserService userService,
			BoardService boardService,
			CardService cardService) {
		this.turnRepository = turnRepository;
		this.playerRepository = playerRepository;
		this.gameRepository = gameRepository;
		this.userService = userService;
		this.boardService = boardService;
		this.cardService = cardService;
	}

	@Transactional
	public InitialRollResult initialRoll(String code) {
		Game game = findStartedGame(code);
		Player player = findCurrentPlayer(game);
		if (player.getInitialDiceResult() != null) {
			throw new IllegalArgumentException("Ya has realizado la tirada inicial");
		}

		int[] dice = rollDice();
		player.setInitialDiceOne(dice[0]);
		player.setInitialDiceTwo(dice[1]);
		int result = dice[0] + dice[1];
		player.setInitialDiceResult(result);
		playerRepository.save(player);

		List<Player> players = playerRepository.findByGameOrderByIdAsc(game);
		boolean orderDetermined = players.stream().allMatch(candidate -> candidate.getInitialDiceResult() != null);
		if (orderDetermined) {
			resolveTies(players);
			Player startingPlayer = players.stream()
					.max(Comparator.comparing(Player::getInitialDiceResult)
							.thenComparing(Player::getTurnOrder))
					.orElseThrow(() -> new IllegalArgumentException("No hay jugadores para iniciar el turno"));
			int playerCount = players.size();
			int startingOrder = startingPlayer.getTurnOrder();
			players.sort(Comparator.comparingInt(candidate -> {
				int distance = candidate.getTurnOrder() - startingOrder;
				return distance < 0 ? distance + playerCount : distance;
			}));
			for (int i = 0; i < players.size(); i++) {
				players.get(i).setTurnOrder(i + 1);
			}
			playerRepository.saveAll(players);
			createTurn(game, startingPlayer, 1);
		}

		return new InitialRollResult(player.getId(), result, orderDetermined, toPlayerRolls(players));
	}

	@Transactional
	public Turn roll(Integer turnId) {
		Turn turn = findTurn(turnId);
		validateAction(turn);
		if (turn.getDiceResult() != null) {
			throw new IllegalArgumentException("Ya has tirado los dados en este turno");
		}
		if (turn.isHasMoved()) {
			throw new IllegalArgumentException("Ya te has movido en este turno");
		}
		int[] dice = rollDice();
		turn.setDiceOne(dice[0]);
		turn.setDiceTwo(dice[1]);
		turn.setDiceResult(dice[0] + dice[1] + turn.getMovementBonus());
		return turnRepository.save(turn);
	}

	@Transactional(readOnly = true)
	public List<Box> getReachableBoxes(Integer turnId) {
		Turn turn = findTurn(turnId);
		validateAction(turn);
		if (turn.getDiceResult() == null) {
			throw new IllegalArgumentException("Debes tirar los dados antes de consultar las casillas alcanzables");
		}
		if (turn.isHasMoved()) {
			return List.of();
		}
		return boardService.getReachableBoxes(turn.getPlayer(), turn.getDiceResult());
	}

	@Transactional
	public TurnActionResponse move(Integer turnId, Integer targetBoxId) {
		Turn turn = findTurn(turnId);
		validateAction(turn);
		if (turn.getDiceResult() == null) {
			throw new IllegalArgumentException("Debes tirar los dados antes de moverte");
		}
		if (turn.isHasMoved()) {
			throw new IllegalArgumentException("Ya te has movido en este turno");
		}
		Box destination = boardService.movePlayer(turn.getPlayer(), targetBoxId, turn.getDiceResult());
		turn.setHasMoved(true);
		boolean landedOnBonus = BoardLayout.isBonusCell(destination.getX(), destination.getY());
		BonusCard drawnCard = landedOnBonus
				? cardService.drawBonusCard(turn.getGame(), turn.getPlayer())
				: null;
		Turn savedTurn = turnRepository.save(turn);
		return new TurnActionResponse(savedTurn, BonusCardResponse.from(drawnCard), landedOnBonus);
	}

	@Transactional
	public BonusCardResponse useBonusCard(Integer turnId, Integer cardId, RoomType room) {
		return useBonusCard(turnId, cardId, room, null);
	}

	@Transactional
	public BonusCardResponse useBonusCard(Integer turnId, Integer cardId, RoomType room, Integer targetPlayerId) {
		Turn turn = findTurn(turnId);
		validateAction(turn);
		BonusCard card = cardService.findBonusCardForPlayer(cardId, turn.getPlayer());

		switch (card.getEffect()) {
			case EXTRA_DICE_6 -> {
				if (turn.isHasMoved()) {
					turn.setDiceResult(6);
					turn.setHasMoved(false);
				} else {
					turn.setMovementBonus(turn.getMovementBonus() + 6);
					if (turn.getDiceResult() != null) {
						turn.setDiceResult(turn.getDiceResult() + 6);
					}
				}
			}
			case TELEPORT_ANY_ROOM -> {
				if (!card.isImmediate() && (turn.isHasMoved() || turn.getDiceResult() != null)) {
					throw new IllegalArgumentException("La carta de teletransporte debe usarse antes de tirar los dados");
				}
				if (room == null || room == RoomType.CENTER) {
					throw new IllegalArgumentException("Elige una habitación válida para teletransportarte");
				}
				boardService.teleportPlayerToRoom(turn.getPlayer(), room);
				turn.setHasMoved(true);
			}
			case EXTRA_TURN -> turn.setExtraTurn(true);
			case REVEAL_CARD -> cardService.createPublicReveal(turn.getGame(), turn.getPlayer(), targetPlayerId, card);
			case PEEK_CARD, EXTRA_QUESTION -> throw new IllegalArgumentException(
					"Esta carta debe usarse durante su acción específica");
			case SKIP_REFUTATION -> throw new IllegalArgumentException(
					"La carta solo se puede usar durante una fase de refutación");
		}

		cardService.discardBonusCard(card);
		turnRepository.save(turn);
		return BonusCardResponse.from(card);
	}

	@Transactional
	public Turn useSecretPassage(Integer turnId) {
		Turn turn = findTurn(turnId);
		validateAction(turn);
		if (turn.isHasMoved()) {
			throw new IllegalArgumentException("Ya te has movido en este turno");
		}
		if (turn.getDiceResult() != null) {
			throw new IllegalArgumentException("No puedes usar un pasadizo secreto si ya has tirado los dados");
		}
		boardService.useSecretPassage(turn.getPlayer());
		turn.setHasMoved(true);
		return turnRepository.save(turn);
	}

	@Transactional
	public Turn finishTurn(Integer turnId) {
		Turn turn = findTurn(turnId);
		validateAction(turn);
		return advanceTurn(turn, TurnStatus.FINISHED);
	}

	@Transactional(readOnly = true)
	public Turn findTurn(Integer turnId) {
		return turnRepository.findById(turnId)
				.orElseThrow(() -> new ResourceNotFoundException("Turno", "id", turnId));
	}

	@Transactional(readOnly = true)
	public void validateAction(Turn turn) {
		if (turn.getStatus() != TurnStatus.ACTIVE) {
			throw new IllegalArgumentException("El turno no está activo");
		}
		User current = userService.findCurrentUser();
		if (!turn.getPlayer().getUser().getId().equals(current.getId())) {
			throw new AccessDeniedException("No es tu turno");
		}
		if (turn.getExpiresAt() == null || !turn.getExpiresAt().isAfter(Instant.now())) {
			throw new IllegalArgumentException("El tiempo del turno ha terminado");
		}
	}

	@Scheduled(fixedDelay = 1000)
	@Transactional
	public void finishExpiredTurns() {
		for (Turn turn : turnRepository.findByStatusAndExpiresAtLessThanEqual(TurnStatus.ACTIVE, Instant.now())) {
			advanceTurn(turn, TurnStatus.TIMEOUT);
		}
	}

	private Turn advanceTurn(Turn current, TurnStatus finalStatus) {
		current.setStatus(finalStatus);
		turnRepository.save(current);

		List<Player> players = playerRepository.findByGameOrderByIdAsc(current.getGame()).stream()
				.filter(player -> !player.isEliminated() && player.getTurnOrder() != null)
				.sorted(Comparator.comparing(Player::getTurnOrder))
				.toList();
		if (players.isEmpty()) {
			current.getGame().setStatus(GameStatus.ENDED);
			gameRepository.save(current.getGame());
			return current;
		}
		int currentIndex = players.indexOf(current.getPlayer());
		Player next;
		if (current.isExtraTurn() && !current.getPlayer().isEliminated()) {
			next = current.getPlayer();
		} else {
			int nextIndex = currentIndex >= 0 ? (currentIndex + 1) % players.size() : 0;
			next = players.get(nextIndex);
		}
		return createTurn(current.getGame(), next, current.getTurnNumber() + 1);
	}

	private Turn createTurn(Game game, Player player, int turnNumber) {
		Instant start = Instant.now();
		Turn turn = new Turn();
		turn.setGame(game);
		turn.setPlayer(player);
		turn.setTurnNumber(turnNumber);
		turn.setStatus(TurnStatus.ACTIVE);
		turn.setHasMoved(false);
		turn.setStartedAt(start);
		turn.setExpiresAt(start.plus(TURN_DURATION));
		return turnRepository.save(turn);
	}

	private void resolveTies(List<Player> players) {
		int maxScore = players.stream()
				.mapToInt(Player::getInitialDiceResult)
				.max()
				.orElse(0);
		List<Player> tiedPlayers = players.stream()
				.filter(p -> p.getInitialDiceResult() == maxScore)
				.toList();
		if (tiedPlayers.size() <= 1) {
			return;
		}

		List<Player> contenders = new ArrayList<>(tiedPlayers);
		while (contenders.size() > 1) {
			for (Player contender : contenders) {
				int[] dice = rollDice();
				contender.setInitialDiceOne(dice[0]);
				contender.setInitialDiceTwo(dice[1]);
				contender.setInitialDiceResult(dice[0] + dice[1]);
			}
			int roundMax = contenders.stream()
					.mapToInt(Player::getInitialDiceResult)
					.max()
					.orElse(0);
			contenders = contenders.stream()
					.filter(p -> p.getInitialDiceResult() == roundMax)
					.toList();
		}

		Player winner = contenders.get(0);
		int otherMax = players.stream()
				.filter(p -> !p.getId().equals(winner.getId()))
				.mapToInt(Player::getInitialDiceResult)
				.max()
				.orElse(0);
		while (winner.getInitialDiceResult() <= otherMax) {
			int[] dice = rollDice();
			winner.setInitialDiceOne(dice[0]);
			winner.setInitialDiceTwo(dice[1]);
			winner.setInitialDiceResult(dice[0] + dice[1]);
			if (winner.getInitialDiceResult() > otherMax) {
				break;
			}
			if (otherMax >= 12) {
				winner.setInitialDiceResult(12);
				winner.setInitialDiceOne(6);
				winner.setInitialDiceTwo(6);
				break;
			}
		}
	}

	private List<PlayerRoll> toPlayerRolls(List<Player> players) {
		return players.stream()
				.map(player -> new PlayerRoll(player.getId(), player.getInitialDiceResult(), player.getTurnOrder()))
				.toList();
	}

	private Game findStartedGame(String code) {
		if (code == null || code.isBlank()) {
			throw new IllegalArgumentException("El código de la partida es obligatorio");
		}
		String normalized = code.trim().toUpperCase();
		if (normalized.startsWith("#")) {
			normalized = normalized.substring(1);
		}
		final String gameCode = normalized;
		Game game = gameRepository.findByCode(gameCode)
				.orElseThrow(() -> new ResourceNotFoundException("Partida", "código", gameCode));
		if (game.getStatus() != GameStatus.STARTED) {
			throw new IllegalArgumentException("La partida todavía no ha comenzado");
		}
		return game;
	}

	private Player findCurrentPlayer(Game game) {
		User current = userService.findCurrentUser();
		return playerRepository.findByGameAndUser(game, current)
				.orElseThrow(() -> new AccessDeniedException("No perteneces a esta partida"));
	}

	private int[] rollDice() {
		return new int[] { random.nextInt(6) + 1, random.nextInt(6) + 1 };
	}
}
