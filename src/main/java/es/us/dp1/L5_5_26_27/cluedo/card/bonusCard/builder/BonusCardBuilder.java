package es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.builder;

import java.util.List;

import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusCard;
import es.us.dp1.L5_5_26_27.cluedo.card.bonusCard.BonusDeck;

/**
 * Builder del patrón Builder para crear las cartas de un mazo bonus.
 * <p>
 * El orden de uso lo marca {@link BonusDeckDirector}: reset, buildCards y
 * getResult.
 */
public interface BonusCardBuilder {

	/** Prepara el builder para el mazo indicado y descarta cualquier resultado anterior. */
	void reset(BonusDeck deck);

	/** Construye todas las cartas bonus. */
	void buildCards();

	/** Devuelve las cartas construidas desde el último reset. */
	List<BonusCard> getResult();
}
