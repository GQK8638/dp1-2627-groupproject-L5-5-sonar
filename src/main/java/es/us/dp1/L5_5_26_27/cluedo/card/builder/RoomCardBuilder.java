package es.us.dp1.L5_5_26_27.cluedo.card.builder;

import java.util.ArrayList;
import java.util.List;

import es.us.dp1.L5_5_26_27.cluedo.board.RoomType;
import es.us.dp1.L5_5_26_27.cluedo.card.GameDeck;
import es.us.dp1.L5_5_26_27.cluedo.card.RoomCard;

/**
 * Builder concreto: construye una carta por cada habitación que tiene carta
 * (todas salvo el centro del tablero, que solo sirve para acusar).
 */
public class RoomCardBuilder implements CardBuilder<RoomCard> {

	private GameDeck deck;
	private List<RoomCard> cards = new ArrayList<>();

	@Override
	public void reset(GameDeck deck) {
		this.deck = deck;
		this.cards = new ArrayList<>();
	}

	@Override
	public void buildCards() {
		for (RoomType room : RoomType.values()) {
			if (!room.isCardRoom()) {
				continue;
			}
			RoomCard card = new RoomCard(room);
			card.setDeck(deck);
			cards.add(card);
		}
	}

	@Override
	public List<RoomCard> getResult() {
		return cards;
	}
}
