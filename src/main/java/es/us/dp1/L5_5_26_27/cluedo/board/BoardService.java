package es.us.dp1.L5_5_26_27.cluedo.board;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.L5_5_26_27.cluedo.board.BoardLayout.Coord;
import es.us.dp1.L5_5_26_27.cluedo.board.BoardLayout.SecretPassage;
import es.us.dp1.L5_5_26_27.cluedo.boxMovement.Box;
import es.us.dp1.L5_5_26_27.cluedo.game.Game;
import es.us.dp1.L5_5_26_27.cluedo.game.GameRepository;
import es.us.dp1.L5_5_26_27.cluedo.player.Player;
import es.us.dp1.L5_5_26_27.cluedo.player.PlayerRepository;
import es.us.dp1.L5_5_26_27.cluedo.user.User;
import es.us.dp1.L5_5_26_27.cluedo.user.UserService;

@Service
public class BoardService {

	private final BoardRepository boardRepository;
	private final PlayerRepository playerRepository;
	private final GameRepository gameRepository;
	private final UserService userService;
	private final BoardMovementCalculator movementCalculator;
	private final BoardInitializer boardInitializer;

	@Autowired
	public BoardService(BoardRepository boardRepository, PlayerRepository playerRepository,
			GameRepository gameRepository, UserService userService,
			BoardMovementCalculator movementCalculator, BoardInitializer boardInitializer) {
		this.boardRepository = boardRepository;
		this.playerRepository = playerRepository;
		this.gameRepository = gameRepository;
		this.userService = userService;
		this.movementCalculator = movementCalculator != null ? movementCalculator : new BoardMovementCalculator();
		this.boardInitializer = boardInitializer != null ? boardInitializer : new BoardInitializer(playerRepository);
	}

	public BoardService(BoardRepository boardRepository, PlayerRepository playerRepository,
			GameRepository gameRepository, UserService userService) {
		this(boardRepository, playerRepository, gameRepository, userService,
				new BoardMovementCalculator(), new BoardInitializer(playerRepository));
	}

	@Transactional
	public Board createForGame(Game game) {
		Board board = new Board();
		board.setGame(game);
		board.setWidth(BoardLayout.WIDTH);
		board.setHeight(BoardLayout.HEIGHT);
		game.setBoard(board);

		Box[][] grid = boardInitializer.initializeBoard(board);
		boardRepository.save(board);

		boardInitializer.placePlayers(game, grid);
		return board;
	}

	@Transactional(readOnly = true)
	public Box findBox(Board board, int x, int y) {
		return board.getBoxes().stream()
				.filter(box -> box.getX() == x && box.getY() == y)
				.findFirst()
				.orElseThrow(() -> new IllegalArgumentException(
						"No existe la casilla (" + x + "," + y + ")"));
	}

	@Transactional(readOnly = true)
	public List<Box> getReachableBoxes(String gameId, int diceRoll) {
		Game game = findGameByIdOrCode(gameId);
		Player player = findCurrentPlayerInGame(game);
		return getReachableBoxes(player, diceRoll);
	}

	@Transactional(readOnly = true)
	public List<Box> getReachableBoxes(Player player, int diceRoll) {
		return movementCalculator.calculateReachableBoxes(player, diceRoll);
	}

	@Transactional
	public Box movePlayer(String gameId, Integer targetBoxId, int diceRoll) {
		Game game = findGameByIdOrCode(gameId);
		Player player = findCurrentPlayerInGame(game);
		return movePlayer(player, targetBoxId, diceRoll);
	}

	@Transactional
	public Box movePlayer(Player player, Integer targetBoxId, int diceRoll) {
		List<Box> reachable = getReachableBoxes(player, diceRoll);
		Box target = reachable.stream()
				.filter(b -> b.getId().equals(targetBoxId))
				.findFirst()
				.orElseThrow(() -> new IllegalArgumentException("Casilla no alcanzable con la tirada actual"));

		if (BoardLayout.isUnclickable(target.getX(), target.getY())) {
			throw new IllegalArgumentException("La casilla seleccionada no es interactuable");
		}

		if (target.getRoom() != null) {
			// Colocar al jugador directamente en el centro de la sala
			Coord center = BoardLayout.roomCenter(target.getRoom());
			Box centerBox = findBox(player.getGame().getBoard(), center.x(), center.y());
			player.setCurrentBox(centerBox);
			if (target.getRoom().isCardRoom()) {
				player.setLastSuggestionRoom(target.getRoom());
			} else {
				player.setLastSuggestionRoom(null);
			}
			playerRepository.save(player);
			return centerBox;
		}

		player.setCurrentBox(target);
		player.setLastSuggestionRoom(null);
		playerRepository.save(player);
		return target;
	}

	@Transactional
	public Box useSecretPassage(Player player) {
		Box current = player.getCurrentBox();
		if (current == null) {
			throw new IllegalArgumentException("El jugador no tiene casilla asignada");
		}
		RoomType currentRoom = current.getRoom();
		if (currentRoom == null) {
			throw new IllegalArgumentException("No estás en ninguna habitación");
		}

		// RN-12: Buscar si la habitación actual tiene pasadizo secreto
		SecretPassage passage = BoardLayout.SECRET_PASSAGES.stream()
				.filter(p -> p.room() == currentRoom)
				.findFirst()
				.orElseThrow(() -> new IllegalArgumentException(
						"La habitación " + currentRoom + " no tiene pasadizo secreto"));

		Board board = player.getGame().getBoard();
		Coord destination = passage.to();
		Box destBox = findBox(board, destination.x(), destination.y());

		player.setCurrentBox(destBox);
		player.setLastSuggestionRoom(destBox.getRoom());
		playerRepository.save(player);
		return destBox;
	}

	@Transactional
	public Box teleportPlayerToRoom(Player player, RoomType room) {
		if (room == null || !room.isCardRoom()) {
			throw new IllegalArgumentException("Debes elegir una habitación válida");
		}
		Board board = player.getGame().getBoard();
		if (board == null) {
			throw new IllegalArgumentException("La partida no tiene tablero");
		}

		Coord center = BoardLayout.roomCenter(room);
		Box destination = findBox(board, center.x(), center.y());
		player.setCurrentBox(destination);
		player.setLastSuggestionRoom(room);
		playerRepository.save(player);
		return destination;
	}

	private Game findGameByIdOrCode(String gameId) {
		if (gameId == null || gameId.isBlank()) {
			throw new IllegalArgumentException("Identificador de partida no válido");
		}
		try {
			Integer id = Integer.parseInt(gameId);
			return gameRepository.findById(id)
					.orElseGet(() -> gameRepository.findByCode(gameId)
							.orElseThrow(() -> new IllegalArgumentException(
									"Partida no encontrada con id/código: " + gameId)));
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
				.orElseThrow(() -> new IllegalArgumentException(
						"El usuario autenticado no participa en esta partida"));
	}
}
