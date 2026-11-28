package es.us.dp1.L5_5_26_27.cluedo.card.builder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import es.us.dp1.L5_5_26_27.cluedo.board.RoomType;
import es.us.dp1.L5_5_26_27.cluedo.card.CharacterCard;
import es.us.dp1.L5_5_26_27.cluedo.card.GameCard;
import es.us.dp1.L5_5_26_27.cluedo.card.GameCardRepository;
import es.us.dp1.L5_5_26_27.cluedo.card.GameDeck;
import es.us.dp1.L5_5_26_27.cluedo.card.GameDeckRepository;
import es.us.dp1.L5_5_26_27.cluedo.card.RoomCard;
import es.us.dp1.L5_5_26_27.cluedo.card.Solution;
import es.us.dp1.L5_5_26_27.cluedo.card.SolutionRepository;
import es.us.dp1.L5_5_26_27.cluedo.card.WeaponCard;
import es.us.dp1.L5_5_26_27.cluedo.game.Game;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.player.Player;
import es.us.dp1.L5_5_26_27.cluedo.player.PlayerRepository;
import es.us.dp1.L5_5_26_27.cluedo.weapon.WeaponType;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.IsolatedTest;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.ServiceTest;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;
import io.qameta.allure.Story;

@ExtendWith(MockitoExtension.class)
@Epic("Card Module")
@Feature("Card builders")
@ServiceTest
@IsolatedTest
class GameDeckDirectorTests {

	private static final long SEED = 42L;
	private static final int TOTAL_CARDS = CharacterType.values().length + WeaponType.values().length
			+ (int) Arrays.stream(RoomType.values()).filter(RoomType::isCardRoom).count();

	@Mock
	private GameDeckRepository gameDeckRepository;

	@Mock
	private SolutionRepository solutionRepository;

	@Mock
	private GameCardRepository gameCardRepository;

	@Mock
	private PlayerRepository playerRepository;

	private GameDeckDirector director;

	private Game game;

	@BeforeEach
	void setUp() {
		game = new Game();
		game.setId(1);
		lenient().when(gameDeckRepository.save(any(GameDeck.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));
		director = newDirector(SEED);
	}

	private GameDeckDirector newDirector(long seed) {
		return new GameDeckDirector(gameDeckRepository, solutionRepository, gameCardRepository,
				playerRepository, new Random(seed));
	}

	private List<Player> players(Game target, int count) {
		List<Player> players = new ArrayList<>();
		for (int i = 0; i < count; i++) {
			Player player = new Player();
			player.setId(i + 1);
			player.setGame(target);
			players.add(player);
		}
		target.setPlayers(players);
		return players;
	}

	@SuppressWarnings("unchecked")
	private List<GameCard> savedCards() {
		ArgumentCaptor<List<GameCard>> captor = ArgumentCaptor.forClass(List.class);
		verify(gameCardRepository).saveAll(captor.capture());
		return captor.getValue();
	}

	@Test
	@DisplayName("Construye con el builder siguiendo siempre el orden reset, buildCards y getResult")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	@SuppressWarnings("unchecked")
	void shouldDriveBuilderStepsInOrder() {
		CardBuilder<CharacterCard> builder = mock(CardBuilder.class);
		CharacterCard card = new CharacterCard(CharacterType.values()[0]);
		when(builder.getResult()).thenReturn(List.of(card));
		GameDeck deck = new GameDeck();

		List<CharacterCard> result = director.construct(builder, deck);

		InOrder order = inOrder(builder);
		order.verify(builder).reset(deck);
		order.verify(builder).buildCards();
		order.verify(builder).getResult();
		assertEquals(List.of(card), result);
	}

	@Test
	@DisplayName("Devuelve una lista modificable aunque el builder devuelva una inmutable")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	@SuppressWarnings("unchecked")
	void shouldReturnModifiableCopyOfBuilderResult() {
		CardBuilder<WeaponCard> builder = mock(CardBuilder.class);
		when(builder.getResult()).thenReturn(List.of(new WeaponCard(WeaponType.values()[0])));

		List<WeaponCard> result = director.construct(builder, new GameDeck());

		result.remove(0);
		assertTrue(result.isEmpty());
	}

	@Test
	@DisplayName("Guarda un mazo asociado a la partida y todas las cartas repartidas apuntan a él")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldLinkAllCardsToSavedGameDeck() {
		players(game, 3);

		director.createAndDealCards(game);

		ArgumentCaptor<GameDeck> deckCaptor = ArgumentCaptor.forClass(GameDeck.class);
		verify(gameDeckRepository).save(deckCaptor.capture());
		GameDeck deck = deckCaptor.getValue();
		assertSame(game, deck.getGame());
		assertTrue(savedCards().stream().allMatch(card -> card.getDeck() == deck));
	}

	@Test
	@DisplayName("Las cartas de la solución no se reparten y el resto del mazo sí")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldExcludeSolutionCardsFromDealtCards() {
		players(game, 4);

		director.createAndDealCards(game);

		Solution solution = game.getSolution();
		verify(solutionRepository).save(solution);
		List<GameCard> cards = savedCards();
		assertEquals(TOTAL_CARDS - 3, cards.size());
		assertFalse(cards.stream().anyMatch(card -> card instanceof CharacterCard c
				&& c.getCharacter() == solution.getCharacterSolution()));
		assertFalse(cards.stream().anyMatch(card -> card instanceof WeaponCard w
				&& w.getWeapon() == solution.getWeaponSolution()));
		assertFalse(cards.stream().anyMatch(card -> card instanceof RoomCard r
				&& r.getRoom() == solution.getRoomSolution()));
	}

	@Test
	@DisplayName("Con la misma semilla aleatoria genera la misma solución")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldBeReproducibleWithSameSeed() {
		Game otherGame = new Game();
		otherGame.setId(2);
		players(game, 3);
		players(otherGame, 3);

		director.createAndDealCards(game);
		newDirector(SEED).createAndDealCards(otherGame);

		Solution first = game.getSolution();
		Solution second = otherGame.getSolution();
		assertEquals(first.getCharacterSolution(), second.getCharacterSolution());
		assertEquals(first.getWeaponSolution(), second.getWeaponSolution());
		assertEquals(first.getRoomSolution(), second.getRoomSolution());
	}

	@Test
	@DisplayName("Sin jugadores guarda las cartas sin dueño y no actualiza jugadores")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldNotDealWhenGameHasNoPlayers() {
		game.setPlayers(null);

		director.createAndDealCards(game);

		List<GameCard> cards = savedCards();
		assertEquals(TOTAL_CARDS - 3, cards.size());
		assertTrue(cards.stream().allMatch(card -> card.getOwner() == null));
		verify(playerRepository, never()).saveAll(any());
	}
}
