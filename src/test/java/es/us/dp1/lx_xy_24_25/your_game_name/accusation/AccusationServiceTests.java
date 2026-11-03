package es.us.dp1.lx_xy_24_25.your_game_name.accusation;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import es.us.dp1.lx_xy_24_25.your_game_name.board.Box;
import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.card.CardService;
import es.us.dp1.lx_xy_24_25.your_game_name.card.CharacterCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.Solution;
import es.us.dp1.lx_xy_24_25.your_game_name.card.SolutionRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.Turn;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnService;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.user.UserService;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;

@ExtendWith(MockitoExtension.class)
class AccusationServiceTests {

	@Mock
	private GameRepository gameRepository;
	@Mock
	private PlayerRepository playerRepository;
	@Mock
	private TurnRepository turnRepository;
	@Mock
	private SolutionRepository solutionRepository;
	@Mock
	private CardService cardService;
	@Mock
	private UserService userService;
	@Mock
	private TurnService turnService;

	@InjectMocks
	private AccusationService accusationService;

	private Game game;
	private Player player;
	private Turn turn;
	private User user;

	@BeforeEach
	void setUp() {
		game = new Game();
		game.setCode("ABC123");
		game.setStatus(GameStatus.STARTED);
		user = new User();
		player = new Player();
		player.setId(1);
		player.setGame(game);
		Box center = new Box();
		center.setRoom(RoomType.CENTER);
		player.setCurrentBox(center);
		turn = new Turn();
		turn.setId(10);
		turn.setPlayer(player);
		turn.setStatus(TurnStatus.ACTIVE);
		when(gameRepository.findByCode("ABC123")).thenReturn(Optional.of(game));
		when(userService.findCurrentUser()).thenReturn(user);
		when(playerRepository.findByGameAndUser(game, user)).thenReturn(Optional.of(player));
		when(turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE))
				.thenReturn(Optional.of(turn));
	}

	@Test
	void shouldEndGameAndSetWinnerForCorrectAccusation() {
		CharacterType character = CharacterType.values()[0];
		WeaponType weapon = WeaponType.values()[0];
		RoomType room = RoomType.KITCHEN;
		Solution solution = new Solution();
		solution.setCharacterSolution(character);
		solution.setWeaponSolution(weapon);
		solution.setRoomSolution(room);
		when(solutionRepository.findByGame(game)).thenReturn(Optional.of(solution));

		AccusationResponse response = accusationService.accuse(" abc123 ", new AccusationRequest(character, weapon, room));

		assertTrue(response.correct());
		assertEquals(GameStatus.ENDED, response.gameStatus());
		assertEquals(player, response.winner());
		assertTrue(response.revealedHiddenCards().isEmpty());
		assertEquals(player, game.getWinner());
		assertEquals(GameStatus.ENDED, game.getStatus());
		assertEquals(TurnStatus.FINISHED, turn.getStatus());
		verify(turnRepository).save(turn);
		verify(gameRepository).save(game);
		verify(playerRepository, never()).save(player);
	}

	@Test
	void shouldEliminatePlayerAndRevealMatchingHiddenCardsForWrongAccusation() {
		CharacterType actualCharacter = CharacterType.values()[0];
		CharacterType accusedCharacter = CharacterType.values()[1];
		Solution solution = new Solution();
		solution.setCharacterSolution(actualCharacter);
		solution.setWeaponSolution(WeaponType.values()[0]);
		solution.setRoomSolution(RoomType.KITCHEN);
		when(solutionRepository.findByGame(game)).thenReturn(Optional.of(solution));
		CharacterCard hiddenMatch = new CharacterCard(accusedCharacter);
		when(cardService.getHiddenCardsMatching(game, accusedCharacter, WeaponType.values()[0], RoomType.KITCHEN))
				.thenReturn(List.of(hiddenMatch));

		AccusationResponse response = accusationService.accuse("ABC123",
				new AccusationRequest(accusedCharacter, WeaponType.values()[0], RoomType.KITCHEN));

		assertFalse(response.correct());
		assertNull(response.winner());
		assertEquals(List.of(hiddenMatch), response.revealedHiddenCards());
		assertTrue(player.isEliminated());
		verify(playerRepository).save(player);
		verify(turnService).finishTurn(10);
		verify(gameRepository, never()).save(game);
	}

	@Test
	void shouldRejectAccusationFromOutsideCenterRoom() {
		Box hallway = new Box();
		player.setCurrentBox(hallway);

		assertThrows(IllegalArgumentException.class,
				() -> accusationService.accuse("ABC123", new AccusationRequest(CharacterType.values()[0],
						WeaponType.values()[0], RoomType.KITCHEN)));
		verify(solutionRepository, never()).findByGame(game);
	}
}
