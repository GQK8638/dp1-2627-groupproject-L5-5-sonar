package es.us.dp1.lx_xy_24_25.your_game_name.card;

import java.util.Optional;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;

public interface BonusDeckRepository extends CrudRepository<BonusDeck, Integer> {

	Optional<BonusDeck> findByGame(Game game);

}
