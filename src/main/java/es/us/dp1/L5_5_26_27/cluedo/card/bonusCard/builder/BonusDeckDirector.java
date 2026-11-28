package es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.builder;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusCard;
import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusCardRepository;
import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusDeck;
import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusDeckRepository;
import es.us.dp1.L5_5_26_27.cluedo.game.Game;

/** Director que construye, baraja y guarda el mazo bonus de una partida. */
@Component
public class BonusDeckDirector {

	private static final int TWO_PLAYERS_COUNT = 2;

	private final BonusDeckRepository bonusDeckRepository;
	private final BonusCardRepository bonusCardRepository;
	private final Random random;

	@Autowired
	public BonusDeckDirector(BonusDeckRepository bonusDeckRepository, BonusCardRepository bonusCardRepository) {
		this(bonusDeckRepository, bonusCardRepository, new Random());
	}

	public BonusDeckDirector(
			BonusDeckRepository bonusDeckRepository,
			BonusCardRepository bonusCardRepository,
			Random random) {
		this.bonusDeckRepository = bonusDeckRepository;
		this.bonusCardRepository = bonusCardRepository;
		this.random = random;
	}

	/** Crea y persiste el mazo bonus, salvo en partidas de dos jugadores. */
	public void createBonusDeck(Game game) {
		if (game.getPlayers().size() == TWO_PLAYERS_COUNT) {
			return;
		}

		BonusDeck deck = new BonusDeck();
		deck.setGame(game);
		deck = bonusDeckRepository.save(deck);

		List<BonusCard> cards = construct(new StandardBonusCardBuilder(), deck);
		Collections.shuffle(cards, random);
		for (int i = 0; i < cards.size(); i++) {
			cards.get(i).setDeckOrder(i);
		}
		bonusCardRepository.saveAll(cards);
	}

	/** Ejecuta siempre los pasos del Builder en el mismo orden. */
	public List<BonusCard> construct(BonusCardBuilder builder, BonusDeck deck) {
		builder.reset(deck);
		builder.buildCards();
		return new ArrayList<>(builder.getResult());
	}
}
