package es.us.dp1.L5_5_26_27.cluedo.card.builder;

import java.util.ArrayList;
import java.util.List;

import es.us.dp1.L5_5_26_27.cluedo.card.GameDeck;
import es.us.dp1.L5_5_26_27.cluedo.card.WeaponCard;
import es.us.dp1.L5_5_26_27.cluedo.weapon.WeaponType;

/**
 * Builder concreto: construye una carta por cada arma del juego.
 */
public class WeaponCardBuilder implements CardBuilder<WeaponCard> {

	private GameDeck deck;
	private List<WeaponCard> cards = new ArrayList<>();

	@Override
	public void reset(GameDeck deck) {
		this.deck = deck;
		this.cards = new ArrayList<>();
	}

	@Override
	public void buildCards() {
		for (WeaponType weapon : WeaponType.values()) {
			WeaponCard card = new WeaponCard(weapon);
			card.setDeck(deck);
			cards.add(card);
		}
	}

	@Override
	public List<WeaponCard> getResult() {
		return cards;
	}
}
