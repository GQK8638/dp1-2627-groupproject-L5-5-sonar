package es.us.dp1.lx_xy_24_25.your_game_name.suggestion;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardLayout;
import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardService;
import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameService;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.Turn;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnService;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponToken;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponTokenRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;
import io.qameta.allure.Owner;

@Epic("Suggestion Module")
@Feature("Formulate Suggestion & Teleport Suspects and Weapons")
@Owner("DP1-team")
@SpringBootTest
@AutoConfigureTestDatabase
class SuggestionServiceTests {

	@Autowired
	private SuggestionService suggestionService;

	@Autowired
	private GameService gameService;

	@Autowired
	private TurnService turnService;

	@Autowired
	private TurnRepository turnRepository;

	@Autowired
	private PlayerRepository playerRepository;

	@Autowired
	private BoardService boardService;

	@Autowired
	private WeaponTokenRepository weaponTokenRepository;

	private void asUser(String username) {
		var auth = new UsernamePasswordAuthenticationToken(
				username, "0wn3r",
				List.of(new SimpleGrantedAuthority("PLAYER")));
		var context = SecurityContextHolder.createEmptyContext();
		context.setAuthentication(auth);
		SecurityContextHolder.setContext(context);
	}

	private Game createAndStartGameWithTurn(String roomName) {
		asUser("player1");
		Game game = gameService.createGame(roomName, 3, CharacterType.AMAPOLA);
		String code = game.getCode();

		asUser("player2");
		gameService.joinGame(code, CharacterType.RUBIO);

		asUser("player3");
		gameService.joinGame(code, CharacterType.BLANCO);

		asUser("player1");
		gameService.startGame(code);

		asUser("player1");
		turnService.initialRoll(code);

		asUser("player2");
		turnService.initialRoll(code);

		asUser("player3");
		turnService.initialRoll(code);

		return game;
	}

	@Test
	@Transactional
	void shouldSuggestSuccessfullyAndTeleportTokens() {
		Game game = createAndStartGameWithTurn("SalaSugerencia1");
		String code = game.getCode();

		Turn activeTurn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow();
		Player activePlayer = activeTurn.getPlayer();

		boardService.teleportPlayerToRoom(activePlayer, RoomType.KITCHEN);

		asUser(activePlayer.getUser().getUsername());
		SuggestionRequest request = new SuggestionRequest(CharacterType.RUBIO, WeaponType.PISTOLA, RoomType.KITCHEN);
		SuggestionResponse response = suggestionService.suggest(code, request);

		assertNotNull(response);
		assertEquals(RoomType.KITCHEN, response.room());
		assertEquals(CharacterType.RUBIO, response.character());
		assertEquals(WeaponType.PISTOLA, response.weapon());
		assertEquals(SuggestionStatus.PENDING, response.status());
		assertNotNull(response.currentResponderId());

		WeaponToken gunToken = weaponTokenRepository.findByGameAndWeapon(game, WeaponType.PISTOLA).orElseThrow();
		assertNotNull(gunToken.getCurrentBox());
		assertEquals(RoomType.KITCHEN, gunToken.getCurrentBox().getRoom());

		Player suspectPlayer = playerRepository.findByGameAndCharacter(game, CharacterType.RUBIO).orElseThrow();
		assertNotNull(suspectPlayer.getCurrentBox());
		assertEquals(RoomType.KITCHEN, suspectPlayer.getCurrentBox().getRoom());
	}

	@Test
	@Transactional
	void shouldFailWhenNotActivePlayerTurn() {
		Game game = createAndStartGameWithTurn("SalaSugerencia2");
		String code = game.getCode();

		Turn activeTurn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow();
		Player activePlayer = activeTurn.getPlayer();

		Player otherPlayer = playerRepository.findByGameOrderByIdAsc(game).stream()
				.filter(p -> !p.getId().equals(activePlayer.getId()))
				.findFirst()
				.orElseThrow();

		boardService.teleportPlayerToRoom(otherPlayer, RoomType.LOUNGE);

		asUser(otherPlayer.getUser().getUsername());
		SuggestionRequest request = new SuggestionRequest(CharacterType.AMAPOLA, WeaponType.CUCHILLO, RoomType.LOUNGE);

		IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
				() -> suggestionService.suggest(code, request));
		assertEquals("No es tu turno", ex.getMessage());
	}

	@Test
	@Transactional
	void shouldFailWhenNotInRoom() {
		Game game = createAndStartGameWithTurn("SalaSugerencia3");
		String code = game.getCode();

		Turn activeTurn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow();
		Player activePlayer = activeTurn.getPlayer();

		boardService.teleportPlayerToRoom(activePlayer, RoomType.KITCHEN);
		var centerCoord = BoardLayout.roomCenter(RoomType.CENTER);
		activePlayer.setCurrentBox(boardService.findBox(game.getBoard(), centerCoord.x(), centerCoord.y()));
		playerRepository.save(activePlayer);

		asUser(activePlayer.getUser().getUsername());
		SuggestionRequest request = new SuggestionRequest(CharacterType.RUBIO, WeaponType.PISTOLA, RoomType.CENTER);

		assertThrows(IllegalArgumentException.class, () -> suggestionService.suggest(code, request));
	}

	@Test
	@Transactional
	void shouldFailWhenRoomDoesNotMatchCurrentRoom() {
		Game game = createAndStartGameWithTurn("SalaSugerencia4");
		String code = game.getCode();

		Turn activeTurn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow();
		Player activePlayer = activeTurn.getPlayer();

		boardService.teleportPlayerToRoom(activePlayer, RoomType.KITCHEN);

		asUser(activePlayer.getUser().getUsername());
		SuggestionRequest request = new SuggestionRequest(CharacterType.RUBIO, WeaponType.PISTOLA, RoomType.DINING_ROOM);

		assertThrows(IllegalArgumentException.class, () -> suggestionService.suggest(code, request));
	}

	@Test
	@Transactional
	void shouldFailWhenSuggestingTwiceInSameTurn() {
		Game game = createAndStartGameWithTurn("SalaSugerencia5");
		String code = game.getCode();

		Turn activeTurn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow();
		Player activePlayer = activeTurn.getPlayer();

		boardService.teleportPlayerToRoom(activePlayer, RoomType.KITCHEN);

		asUser(activePlayer.getUser().getUsername());
		SuggestionRequest request = new SuggestionRequest(CharacterType.RUBIO, WeaponType.PISTOLA, RoomType.KITCHEN);

		SuggestionResponse first = suggestionService.suggest(code, request);
		assertNotNull(first);

		assertThrows(IllegalArgumentException.class, () -> suggestionService.suggest(code, request));
	}
}
