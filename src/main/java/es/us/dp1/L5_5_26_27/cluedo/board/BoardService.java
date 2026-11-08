package es.us.dp1.L5_5_26_27.cluedo.board;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.L5_5_26_27.cluedo.board.BoardLayout.Coord;
import es.us.dp1.L5_5_26_27.cluedo.board.BoardLayout.SecretPassage;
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

	public BoardService(BoardRepository boardRepository, PlayerRepository playerRepository,
			GameRepository gameRepository, UserService userService) {
		this.boardRepository = boardRepository;
		this.playerRepository = playerRepository;
		this.gameRepository = gameRepository;
		this.userService = userService;
	}

	@Transactional
	public Board createForGame(Game game) {
		Board board = new Board();
		board.setGame(game);
		board.setWidth(BoardLayout.WIDTH);
		board.setHeight(BoardLayout.HEIGHT);
		game.setBoard(board);

		Box[][] grid = buildGrid(board);
		linkSecretPassages(grid);

		List<Box> boxes = new ArrayList<>(BoardLayout.WIDTH * BoardLayout.HEIGHT);
		for (int y = 0; y < BoardLayout.HEIGHT; y++) {
			for (int x = 0; x < BoardLayout.WIDTH; x++) {
				boxes.add(grid[y][x]);
			}
		}
		board.setBoxes(boxes);
		boardRepository.save(board);

		placePlayers(game, grid);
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
		if (diceRoll <= 0) {
			return List.of();
		}
		Box startBox = player.getCurrentBox();
		if (startBox == null) {
			throw new IllegalArgumentException("El jugador no tiene casilla asignada en el tablero");
		}
		Board board = player.getGame().getBoard();
		if (board == null) {
			throw new IllegalArgumentException("La partida no tiene tablero");
		}

		Box[][] grid = new Box[BoardLayout.HEIGHT][BoardLayout.WIDTH];
		for (Box b : board.getBoxes()) {
			grid[b.getY()][b.getX()] = b;
		}

		// RN-11: Casillas bloqueadas por otros jugadores en pasillos o puertas
		Set<Integer> blockedBoxIds = new HashSet<>();
		for (Player p : player.getGame().getPlayers()) {
			if (!p.getId().equals(player.getId()) && !p.isEliminated() && p.getCurrentBox() != null) {
				Box occupied = p.getCurrentBox();
				if (occupied.getType() != BoxType.ROOM) {
					blockedBoxIds.add(occupied.getId());
				}
			}
		}

		RoomType startingRoom = startBox.getRoom();

		Set<Box> reachable = new HashSet<>();
		record Step(Box box, int remaining, Set<Integer> visitedPath) {
		}
		Queue<Step> queue = new ArrayDeque<>();

		// Si el jugador empieza dentro de una habitación:
		// Para salir, la casilla inmediatamente exterior a cada puerta cuenta como el
		// paso 1
		int[][] deltas = { { 0, 1 }, { 0, -1 }, { 1, 0 }, { -1, 0 } };
		if (startingRoom != null) {
			for (Box b : board.getBoxes()) {
				if (b.getType() == BoxType.DOOR && b.getRoom() == startingRoom) {
					for (int[] d : deltas) {
						int ox = b.getX() + d[0];
						int oy = b.getY() + d[1];
						if (ox < 0 || ox >= BoardLayout.WIDTH || oy < 0 || oy >= BoardLayout.HEIGHT) {
							continue;
						}
						Box outside = grid[oy][ox];
						if (outside == null || blockedBoxIds.contains(outside.getId())) {
							continue;
						}
						if (outside.getRoom() == startingRoom) {
							continue;
						}

						// Si el exterior conecta directamente con la puerta de otra habitación
						if (outside.getType() == BoxType.DOOR && outside.getRoom() != null) {
							for (Box rBox : board.getBoxes()) {
								if (rBox.getRoom() == outside.getRoom()) {
									reachable.add(rBox);
								}
							}
							reachable.add(outside);
							if (diceRoll > 1) {
								Set<Integer> initialPath = new HashSet<>();
								initialPath.add(b.getId());
								initialPath.add(outside.getId());
								queue.add(new Step(outside, diceRoll - 1, initialPath));
							}
						} else if (outside.getType() == BoxType.PATH || outside.getType() == BoxType.BONUS) {
							reachable.add(outside);
							if (diceRoll > 1) {
								Set<Integer> initialPath = new HashSet<>();
								initialPath.add(b.getId());
								initialPath.add(outside.getId());
								queue.add(new Step(outside, diceRoll - 1, initialPath));
							}
						}
					}
				}
			}
		} else {
			Set<Integer> initialPath = new HashSet<>();
			initialPath.add(startBox.getId());
			queue.add(new Step(startBox, diceRoll, initialPath));
		}

		while (!queue.isEmpty()) {
			Step current = queue.poll();
			Box currBox = current.box();
			int rem = current.remaining();

			if (rem <= 0) {
				continue;
			}

			for (int[] d : deltas) {
				int nx = currBox.getX() + d[0];
				int ny = currBox.getY() + d[1];

				if (nx < 0 || nx >= BoardLayout.WIDTH || ny < 0 || ny >= BoardLayout.HEIGHT) {
					continue;
				}

				if (BoardLayout.isUnclickable(nx, ny)) {
					continue;
				}

				Box neighbor = grid[ny][nx];
				if (neighbor == null || blockedBoxIds.contains(neighbor.getId())) {
					continue;
				}

				// Prohibido retroceder en la misma tirada
				if (current.visitedPath().contains(neighbor.getId())) {
					continue;
				}

				// Caso 1: Vecino es DOOR de otra habitación
				if (neighbor.getType() == BoxType.DOOR && neighbor.getRoom() != null
						&& neighbor.getRoom() != startingRoom) {
					// Llegar a la puerta de una habitación permite entrar en ella
					for (Box rBox : board.getBoxes()) {
						if (rBox.getRoom() == neighbor.getRoom()) {
							reachable.add(rBox);
						}
					}
					reachable.add(neighbor);
					if (rem - 1 > 0) {
						Set<Integer> nextPath = new HashSet<>(current.visitedPath());
						nextPath.add(neighbor.getId());
						queue.add(new Step(neighbor, rem - 1, nextPath));
					}
					continue;
				}

				// Caso 2: Vecino es ROOM interior (las paredes no se atraviesan sin puerta)
				if (neighbor.getType() == BoxType.ROOM) {
					continue;
				}

				// Caso 3: Vecino es PATH o BONUS o DOOR de pasillo
				if (neighbor.getType() == BoxType.PATH || neighbor.getType() == BoxType.BONUS
						|| neighbor.getType() == BoxType.DOOR) {
					reachable.add(neighbor);
					if (rem - 1 > 0) {
						Set<Integer> nextPath = new HashSet<>(current.visitedPath());
						nextPath.add(neighbor.getId());
						queue.add(new Step(neighbor, rem - 1, nextPath));
					}
				}
			}
		}

		reachable.remove(startBox);
		reachable.removeIf(b -> BoardLayout.isUnclickable(b.getX(), b.getY()));
		if (startingRoom != null) {
			// RN-10: No se permite moverse dentro de la misma habitación
			reachable.removeIf(b -> b.getRoom() != null && b.getRoom() == startingRoom);
		}
		return new ArrayList<>(reachable);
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

	private Box[][] buildGrid(Board board) {
		Set<String> doorKeys = toKeySet(BoardLayout.DOORS);
		Set<String> bonusKeys = toKeySet(BoardLayout.BONUS_CELLS);
		Map<String, SecretPassage> passagesByOrigin = new HashMap<>();
		for (SecretPassage passage : BoardLayout.SECRET_PASSAGES) {
			passagesByOrigin.put(key(passage.from()), passage);
		}

		Box[][] grid = new Box[BoardLayout.HEIGHT][BoardLayout.WIDTH];
		for (int y = 0; y < BoardLayout.HEIGHT; y++) {
			for (int x = 0; x < BoardLayout.WIDTH; x++) {
				Box box = new Box();
				box.setBoard(board);
				box.setX(x);
				box.setY(y);

				String cellKey = key(x, y);
				SecretPassage passage = passagesByOrigin.get(cellKey);
				RoomType room = BoardLayout.findRoomAt(x, y);

				if (passage != null) {
					box.setType(BoxType.SECRET_PASSAGE);
					box.setRoom(passage.room());
				} else if (bonusKeys.contains(cellKey)) {
					box.setType(BoxType.BONUS);
				} else if (room != null && doorKeys.contains(cellKey)) {
					box.setType(BoxType.DOOR);
					box.setRoom(room);
				} else if (room != null) {
					box.setType(BoxType.ROOM);
					box.setRoom(room);
				} else {
					box.setType(BoxType.PATH);
				}

				grid[y][x] = box;
			}
		}
		return grid;
	}

	private void linkSecretPassages(Box[][] grid) {
		for (SecretPassage passage : BoardLayout.SECRET_PASSAGES) {
			Box from = grid[passage.from().y()][passage.from().x()];
			Box to = grid[passage.to().y()][passage.to().x()];
			from.setSecretPassageDestination(to);
		}
	}

	private void placePlayers(Game game, Box[][] grid) {
		for (Player player : game.getPlayers()) {
			Coord start = BoardLayout.CHARACTER_STARTS.get(player.getCharacter());
			if (start == null) {
				throw new IllegalArgumentException(
						"No hay casilla de salida para el personaje " + player.getCharacter());
			}
			player.setCurrentBox(grid[start.y()][start.x()]);
		}
		playerRepository.saveAll(game.getPlayers());
	}

	private static Set<String> toKeySet(List<Coord> coords) {
		Set<String> keys = new HashSet<>();
		for (Coord coord : coords) {
			keys.add(key(coord));
		}
		return keys;
	}

	private static String key(Coord coord) {
		return key(coord.x(), coord.y());
	}

	private static String key(int x, int y) {
		return x + "," + y;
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
