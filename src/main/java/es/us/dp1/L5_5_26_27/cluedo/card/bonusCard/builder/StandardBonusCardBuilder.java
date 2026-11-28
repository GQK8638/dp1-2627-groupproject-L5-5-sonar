package es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.builder;

import java.util.ArrayList;
import java.util.List;

import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusCard;
import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusCardEffect;
import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusDeck;

/** Builder concreto que crea las seis cartas bonus del juego. */
public class StandardBonusCardBuilder implements BonusCardBuilder {

	private static final int INITIAL_DECK_ORDER = 0;

	private BonusDeck deck;
	private List<BonusCard> cards = new ArrayList<>();

	@Override
	public void reset(BonusDeck deck) {
		this.deck = deck;
		this.cards = new ArrayList<>();
	}

	@Override
	public void buildCards() {
		add(BonusCardEffect.PEEK_CARD, false);
		add(BonusCardEffect.EXTRA_DICE_6, false);
		add(BonusCardEffect.EXTRA_TURN, false);
		add(BonusCardEffect.TELEPORT_ANY_ROOM, true);
		add(BonusCardEffect.EXTRA_QUESTION, true);
		add(BonusCardEffect.REVEAL_CARD, true);
	}

	@Override
	public List<BonusCard> getResult() {
		return cards;
	}

	private void add(BonusCardEffect effect, boolean immediate) {
		BonusCard card = new BonusCard(effect, immediate, INITIAL_DECK_ORDER);
		card.setDeck(deck);
		cards.add(card);
	}
}
