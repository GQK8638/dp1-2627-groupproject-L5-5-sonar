package es.us.dp1.L5_5_26_27.cluedo.card.builder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import es.us.dp1.L5_5_26_27.cluedo.board.RoomType;
import es.us.dp1.L5_5_26_27.cluedo.card.CharacterCard;
import es.us.dp1.L5_5_26_27.cluedo.card.GameCard;
import es.us.dp1.L5_5_26_27.cluedo.card.GameDeck;
import es.us.dp1.L5_5_26_27.cluedo.card.RoomCard;
import es.us.dp1.L5_5_26_27.cluedo.card.WeaponCard;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.weapon.WeaponType;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.IsolatedTest;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.ModelTest;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;
import io.qameta.allure.Story;

@Epic("Card Module")
@Feature("Card builders")
@ModelTest
@IsolatedTest
class CardBuildersTests {

	private GameDeck deck;

	@BeforeEach
	void setUp() {
		deck = new GameDeck();
		deck.setId(1);
	}

	static Stream<CardBuilder<? extends GameCard>> builders() {
		return Stream.of(new CharacterCardBuilder(), new WeaponCardBuilder(), new RoomCardBuilder());
	}

	@Test
	@DisplayName("El builder de personajes crea una carta por cada personaje")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldBuildOneCardPerCharacter() {
		CharacterCardBuilder builder = new CharacterCardBuilder();
		builder.reset(deck);
		builder.buildCards();

		List<CharacterCard> cards = builder.getResult();

		assertEquals(CharacterType.values().length, cards.size());
		assertEquals(EnumSet.allOf(CharacterType.class),
				cards.stream().map(CharacterCard::getCharacter).collect(Collectors.toSet()));
	}

	@Test
	@DisplayName("El builder de armas crea una carta por cada arma")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldBuildOneCardPerWeapon() {
		WeaponCardBuilder builder = new WeaponCardBuilder();
		builder.reset(deck);
		builder.buildCards();

		List<WeaponCard> cards = builder.getResult();

		assertEquals(WeaponType.values().length, cards.size());
		assertEquals(EnumSet.allOf(WeaponType.class),
				cards.stream().map(WeaponCard::getWeapon).collect(Collectors.toSet()));
	}

	@Test
	@DisplayName("El builder de habitaciones crea una carta por habitación jugable y excluye el centro")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldBuildOneCardPerCardRoomExcludingCenter() {
		RoomCardBuilder builder = new RoomCardBuilder();
		builder.reset(deck);
		builder.buildCards();

		List<RoomCard> cards = builder.getResult();
		Set<RoomType> expectedRooms = Arrays.stream(RoomType.values())
				.filter(RoomType::isCardRoom)
				.collect(Collectors.toSet());

		assertEquals(expectedRooms.size(), cards.size());
		assertEquals(expectedRooms, cards.stream().map(RoomCard::getRoom).collect(Collectors.toSet()));
		assertFalse(cards.stream().anyMatch(card -> card.getRoom() == RoomType.CENTER));
	}

	@ParameterizedTest
	@MethodSource("builders")
	@DisplayName("Las cartas construidas pertenecen al mazo, no tienen dueño y no están ocultas")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldBuildCardsLinkedToDeckWithoutOwner(CardBuilder<? extends GameCard> builder) {
		builder.reset(deck);
		builder.buildCards();

		List<? extends GameCard> cards = builder.getResult();

		assertFalse(cards.isEmpty());
		assertTrue(cards.stream().allMatch(card -> card.getDeck() == deck));
		assertTrue(cards.stream().allMatch(card -> card.getOwner() == null));
		assertTrue(cards.stream().noneMatch(GameCard::isHidden));
	}

	@ParameterizedTest
	@MethodSource("builders")
	@DisplayName("Antes de construir el resultado está vacío")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldReturnEmptyResultBeforeBuilding(CardBuilder<? extends GameCard> builder) {
		builder.reset(deck);

		assertTrue(builder.getResult().isEmpty());
	}

	@ParameterizedTest
	@MethodSource("builders")
	@DisplayName("Reset descarta la construcción anterior y asocia las cartas al nuevo mazo")
	@Story("HU-018: Preparar el sobre y repartir las cartas.")
	void shouldDiscardPreviousBuildOnReset(CardBuilder<? extends GameCard> builder) {
		builder.reset(deck);
		builder.buildCards();
		int expectedSize = builder.getResult().size();

		GameDeck otherDeck = new GameDeck();
		otherDeck.setId(2);
		builder.reset(otherDeck);
		builder.buildCards();

		List<? extends GameCard> cards = builder.getResult();
		assertEquals(expectedSize, cards.size());
		assertTrue(cards.stream().allMatch(card -> card.getDeck() == otherDeck));
	}
}
