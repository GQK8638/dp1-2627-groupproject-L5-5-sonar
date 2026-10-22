package es.us.dp1.lx_xy_24_25.your_game_name.card;

import java.util.List;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;

public interface BonusCardRepository extends CrudRepository<BonusCard, Integer> {

	List<BonusCard> findByDeckAndHolderIsNullAndUsedFalseOrderByDeckOrderAsc(BonusDeck deck);

	List<BonusCard> findByHolderAndUsedFalse(Player holder);

}
