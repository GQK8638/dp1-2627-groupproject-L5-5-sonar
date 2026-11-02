package es.us.dp1.lx_xy_24_25.your_game_name.weapon;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.board.Board;
import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardLayout;
import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardLayout.Coord;
import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardService;
import es.us.dp1.lx_xy_24_25.your_game_name.board.Box;
import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;

@Service
public class WeaponTokenService {

	private final WeaponTokenRepository weaponTokenRepository;
	private final BoardService boardService;

	public WeaponTokenService(WeaponTokenRepository weaponTokenRepository, BoardService boardService) {
		this.weaponTokenRepository = weaponTokenRepository;
		this.boardService = boardService;
	}

	@Transactional
	public void createForGame(Game game) {
		Board board = game.getBoard();
		if (board == null) {
			throw new IllegalArgumentException("La partida no tiene tablero para colocar las armas");
		}

		List<WeaponToken> tokens = new ArrayList<>();
		for (WeaponType weapon : WeaponType.values()) {
			WeaponToken token = new WeaponToken();
			token.setGame(game);
			token.setWeapon(weapon);
			token.setCurrentBox(startingBox(board, weapon));
			tokens.add(token);
		}
		weaponTokenRepository.saveAll(tokens);
		game.getWeaponTokens().addAll(tokens);
	}

	@Transactional
	public WeaponToken teleportWeaponToRoom(Game game, WeaponType weapon, RoomType room) {
		if (room == null || !room.isCardRoom()) {
			throw new IllegalArgumentException("Debes elegir una habitación válida para mover el arma");
		}
		Board board = game.getBoard();
		if (board == null) {
			throw new IllegalArgumentException("La partida no tiene tablero");
		}
		Coord center = BoardLayout.roomCenter(room);
		Box destination = boardService.findBox(board, center.x(), center.y());
		WeaponToken token = weaponTokenRepository.findByGameAndWeapon(game, weapon)
				.orElseThrow(() -> new IllegalArgumentException("No se encontró el arma " + weapon + " en la partida"));
		token.setCurrentBox(destination);
		return weaponTokenRepository.save(token);
	}

	private Box startingBox(Board board, WeaponType weapon) {
		RoomType room = BoardLayout.WEAPON_START_ROOMS.get(weapon);
		Coord center = BoardLayout.roomCenter(room);
		return boardService.findBox(board, center.x(), center.y());
	}
}
