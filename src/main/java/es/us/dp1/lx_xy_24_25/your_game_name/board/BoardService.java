package es.us.dp1.lx_xy_24_25.your_game_name.board;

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

import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardLayout.Coord;
import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardLayout.RoomArea;
import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardLayout.SecretPassage;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;

@Service
public class BoardService {

	private final BoardRepository boardRepository;
	private final PlayerRepository playerRepository;

	public BoardService(BoardRepository boardRepository, PlayerRepository playerRepository) {
		this.boardRepository = boardRepository;
		this.playerRepository = playerRepository;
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

		RoomType startingRoom = (startBox.getType() == BoxType.ROOM || startBox.getType() == BoxType.SECRET_PASSAGE)
				? startBox.getRoom()
				: null;

		Set<Box> reachable = new HashSet<>();
		record Step(Box box, int remaining) {}
		Queue<Step> queue = new ArrayDeque<>();
		Set<String> visited = new HashSet<>();

		// Si el jugador empieza dentro de una habitación, puede salir por cualquiera de las puertas de esa habitación
		if (startingRoom != null) {
			for (Box b : board.getBoxes()) {
				if (b.getType() == BoxType.DOOR && b.getRoom() == startingRoom) {
					if (!blockedBoxIds.contains(b.getId())) {
						if (diceRoll == 1) {
							reachable.add(b);
						} else {
							queue.add(new Step(b, diceRoll - 1));
							visited.add(b.getX() + "," + b.getY() + ":" + (diceRoll - 1));
						}
					}
				}
			}
		} else {
			queue.add(new Step(startBox, diceRoll));
			visited.add(startBox.getX() + "," + startBox.getY() + ":" + diceRoll);
		}

		int[][] deltas = { { 0, 1 }, { 0, -1 }, { 1, 0 }, { -1, 0 } };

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

				Box neighbor = grid[ny][nx];
				if (neighbor == null || blockedBoxIds.contains(neighbor.getId())) {
					continue;
				}

				// Caso 1: Vecino es ROOM
				if (neighbor.getType() == BoxType.ROOM) {
					// Solo se puede entrar a una habitación si venimos desde una puerta de esa habitación
					if (currBox.getType() == BoxType.DOOR && currBox.getRoom() == neighbor.getRoom()) {
						// RN-10: No reentrar a la misma habitación de inicio si no ha salido a un pasillo
						if (startingRoom == null || neighbor.getRoom() != startingRoom) {
							// Entrar en una habitación agota el movimiento y permite seleccionar la sala
							for (Box rBox : board.getBoxes()) {
								if (rBox.getRoom() == neighbor.getRoom()) {
									reachable.add(rBox);
								}
							}
						}
					}
					continue;
				}

				// Caso 2: Vecino es PATH, BONUS o DOOR
				if (neighbor.getType() == BoxType.PATH || neighbor.getType() == BoxType.BONUS || neighbor.getType() == BoxType.DOOR) {
					String visitKey = nx + "," + ny + ":" + (rem - 1);
					if (visited.add(visitKey)) {
						if (rem - 1 == 0) {
							reachable.add(neighbor);
						} else {
							queue.add(new Step(neighbor, rem - 1));
						}
					}
				}
			}
		}

		reachable.remove(startBox);
		return new ArrayList<>(reachable);
	}

	@Transactional
	public Box movePlayer(Player player, Integer targetBoxId, int diceRoll) {
		List<Box> reachable = getReachableBoxes(player, diceRoll);
		Box target = reachable.stream()
				.filter(b -> b.getId().equals(targetBoxId))
				.findFirst()
				.orElseThrow(() -> new IllegalArgumentException("Casilla no alcanzable con la tirada actual"));

		player.setCurrentBox(target);
		if (target.getRoom() != null && target.getRoom().isCardRoom()) {
			player.setLastSuggestionRoom(target.getRoom());
		} else if (target.getType() == BoxType.PATH || target.getType() == BoxType.BONUS) {
			player.setLastSuggestionRoom(null);
		}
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
				RoomArea roomArea = BoardLayout.findRoomAt(x, y);

				if (passage != null) {
					box.setType(BoxType.SECRET_PASSAGE);
					box.setRoom(passage.room());
				} else if (bonusKeys.contains(cellKey)) {
					box.setType(BoxType.BONUS);
				} else if (roomArea != null && doorKeys.contains(cellKey)) {
					box.setType(BoxType.DOOR);
					box.setRoom(roomArea.room());
				} else if (roomArea != null) {
					box.setType(BoxType.ROOM);
					box.setRoom(roomArea.room());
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
		Coord center = BoardLayout.roomCenter(RoomType.CENTER);
		Box centerBox = grid[center.y()][center.x()];
		for (Player player : game.getPlayers()) {
			player.setCurrentBox(centerBox);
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
}
