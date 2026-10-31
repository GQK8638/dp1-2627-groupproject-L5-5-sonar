package es.us.dp1.lx_xy_24_25.your_game_name.card;

import java.util.List;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;

public interface GameCardRepository extends CrudRepository<GameCard, Integer> {

	List<GameCard> findByDeck(GameDeck deck);

	List<GameCard> findByOwner(Player owner);

	List<GameCard> findByDeckAndOwnerIsNull(GameDeck deck);

	List<GameCard> findByDeckAndOwnerIsNullAndHiddenFalse(GameDeck deck);

	List<GameCard> findByDeckAndOwnerIsNullAndHiddenTrue(GameDeck deck);

}
