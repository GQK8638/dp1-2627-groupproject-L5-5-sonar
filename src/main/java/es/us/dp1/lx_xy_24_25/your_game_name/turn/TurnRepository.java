package es.us.dp1.lx_xy_24_25.your_game_name.turn;

import java.util.List;
import java.util.Optional;
import java.time.Instant;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;

public interface TurnRepository extends CrudRepository<Turn, Integer> {

	Optional<Turn> findFirstByGameAndStatusOrderByTurnNumberDesc(Game game, TurnStatus status);

	List<Turn> findByGameOrderByTurnNumberAsc(Game game);

	List<Turn> findByPlayerOrderByTurnNumberAsc(Player player);

	List<Turn> findByStatusAndExpiresAtLessThanEqual(TurnStatus status, Instant expiresAt);
}
