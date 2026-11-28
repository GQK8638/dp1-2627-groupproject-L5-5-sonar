package es.us.dp1.L5_5_26_27.cluedo.card.builder;

import java.util.List;

import es.us.dp1.L5_5_26_27.cluedo.card.GameCard;
import es.us.dp1.L5_5_26_27.cluedo.card.GameDeck;

/**
 * Builder del patrón Builder: define los pasos para construir las cartas de un
 * tipo concreto (personaje, arma o habitación) asociadas a un mazo.
 * <p>
 * El orden de uso lo marca el {@link GameDeckDirector}: {@link #reset(GameDeck)},
 * {@link #buildCards()} y {@link #getResult()}.
 *
 * @param <T> tipo de carta que construye el builder
 */
public interface CardBuilder<T extends GameCard> {

	/**
	 * Descarta cualquier construcción anterior y prepara el builder para crear
	 * cartas del mazo indicado.
	 */
	void reset(GameDeck deck);

	/**
	 * Crea todas las cartas de este tipo y las asocia al mazo.
	 */
	void buildCards();

	/**
	 * Devuelve las cartas construidas desde el último {@link #reset(GameDeck)}.
	 */
	List<T> getResult();
}
