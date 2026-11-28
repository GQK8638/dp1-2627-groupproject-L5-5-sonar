package es.us.dp1.L5_5_26_27.cluedo.card.builder;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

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
import es.us.dp1.L5_5_26_27.cluedo.player.Player;
import es.us.dp1.L5_5_26_27.cluedo.player.PlayerRepository;

/**
 * Director del patrón Builder: prepara el mazo de una partida.
 * <p>
 * Usa un {@link CardBuilder} distinto para cada tipo de carta (personaje, arma
 * y habitación). Después separa la {@link Solution}, baraja las cartas que
 * quedan y las reparte entre los jugadores.
 */
@Component
public class GameDeckDirector {

	private static final int TWO_PLAYERS_COUNT = 2;
	private static final int TWO_PLAYERS_HIDDEN_CARDS_COUNT = 4;
	private static final int SECRET_CARD_INDEX = 0;

	private final GameDeckRepository gameDeckRepository;
	private final SolutionRepository solutionRepository;
	private final GameCardRepository gameCardRepository;
	private final PlayerRepository playerRepository;
	private final Random random;

	@Autowired
	public GameDeckDirector(
			GameDeckRepository gameDeckRepository,
			SolutionRepository solutionRepository,
			GameCardRepository gameCardRepository,
			PlayerRepository playerRepository) {
		this(gameDeckRepository, solutionRepository, gameCardRepository, playerRepository, new Random());
	}

	public GameDeckDirector(
			GameDeckRepository gameDeckRepository,
			SolutionRepository solutionRepository,
			GameCardRepository gameCardRepository,
			PlayerRepository playerRepository,
			Random random) {
		this.gameDeckRepository = gameDeckRepository;
		this.solutionRepository = solutionRepository;
		this.gameCardRepository = gameCardRepository;
		this.playerRepository = playerRepository;
		this.random = random;
	}

	/**
	 * Crea el mazo de la partida, guarda la solución y reparte el resto de
	 * cartas entre los jugadores.
	 * <p>
	 * Crea builders nuevos en cada llamada porque guardan estado y el Director es
	 * un bean singleton que pueden usar varias partidas a la vez.
	 */
	public void createAndDealCards(Game game) {
		GameDeck gameDeck = new GameDeck();
		gameDeck.setGame(game);
		gameDeck = gameDeckRepository.save(gameDeck);

		List<CharacterCard> characterCards = construct(new CharacterCardBuilder(), gameDeck);
		List<WeaponCard> weaponCards = construct(new WeaponCardBuilder(), gameDeck);
		List<RoomCard> roomCards = construct(new RoomCardBuilder(), gameDeck);

		Collections.shuffle(characterCards, random);
		Collections.shuffle(weaponCards, random);
		Collections.shuffle(roomCards, random);

		Solution solution = buildSolution(game,
				characterCards.remove(SECRET_CARD_INDEX),
				weaponCards.remove(SECRET_CARD_INDEX),
				roomCards.remove(SECRET_CARD_INDEX));
		solutionRepository.save(solution);
		game.setSolution(solution);

		List<GameCard> cardsToDeal = new ArrayList<>();
		cardsToDeal.addAll(characterCards);
		cardsToDeal.addAll(weaponCards);
		cardsToDeal.addAll(roomCards);
		Collections.shuffle(cardsToDeal, random);

		dealCardsToPlayers(game.getPlayers(), cardsToDeal);

		gameCardRepository.saveAll(cardsToDeal);
		if (game.getPlayers() != null) {
			playerRepository.saveAll(game.getPlayers());
		}
	}

	/**
	 * Construye las cartas de un tipo con el builder recibido, siempre en el
	 * mismo orden: reset, construcción y resultado.
	 */
	public <T extends GameCard> List<T> construct(CardBuilder<T> builder, GameDeck deck) {
		builder.reset(deck);
		builder.buildCards();
		return new ArrayList<>(builder.getResult());
	}

	private Solution buildSolution(Game game, CharacterCard character, WeaponCard weapon, RoomCard room) {
		Solution solution = new Solution();
		solution.setGame(game);
		solution.setCharacterSolution(character.getCharacter());
		solution.setWeaponSolution(weapon.getWeapon());
		solution.setRoomSolution(room.getRoom());
		return solution;
	}

	private void dealCardsToPlayers(List<Player> players, List<GameCard> cardsToDeal) {
		if (players == null || players.isEmpty()) {
			return;
		}
		int numPlayers = players.size();

		if (numPlayers == TWO_PLAYERS_COUNT) {
			for (int i = 0; i < TWO_PLAYERS_HIDDEN_CARDS_COUNT; i++) {
				cardsToDeal.get(i).setHidden(true);
			}

			int playerIndex = 0;
			for (int i = TWO_PLAYERS_HIDDEN_CARDS_COUNT; i < cardsToDeal.size(); i++) {
				GameCard card = cardsToDeal.get(i);
				Player owner = players.get(playerIndex % numPlayers);
				card.setOwner(owner);
				owner.getHand().add(card);
				playerIndex++;
			}
		} else {
			int cardsPerPlayer = cardsToDeal.size() / numPlayers;
			int totalDealableCards = cardsPerPlayer * numPlayers;

			for (int i = 0; i < totalDealableCards; i++) {
				Player owner = players.get(i % numPlayers);
				GameCard card = cardsToDeal.get(i);
				card.setOwner(owner);
				owner.getHand().add(card);
			}
		}
	}
}
