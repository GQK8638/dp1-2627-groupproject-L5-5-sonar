package es.us.dp1.L5_5_26_27.cluedo.card.builder;

import java.util.ArrayList;
import java.util.List;

import es.us.dp1.L5_5_26_27.cluedo.card.CharacterCard;
import es.us.dp1.L5_5_26_27.cluedo.card.GameDeck;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;

/**
 * Builder concreto: construye una carta por cada personaje del juego.
 */
public class CharacterCardBuilder implements CardBuilder<CharacterCard> {

	private GameDeck deck;
	private List<CharacterCard> cards = new ArrayList<>();

	@Override
	public void reset(GameDeck deck) {
		this.deck = deck;
		this.cards = new ArrayList<>();
	}

	@Override
	public void buildCards() {
		for (CharacterType character : CharacterType.values()) {
			CharacterCard card = new CharacterCard(character);
			card.setDeck(deck);
			cards.add(card);
		}
	}

	@Override
	public List<CharacterCard> getResult() {
		return cards;
	}
}
