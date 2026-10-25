package es.us.dp1.lx_xy_24_25.your_game_name.board;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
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
}
