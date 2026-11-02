package es.us.dp1.lx_xy_24_25.your_game_name.suggestion;

import java.util.Optional;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.Turn;

public interface SuggestionRepository extends CrudRepository<Suggestion, Integer> {

	Optional<Suggestion> findByTurn(Turn turn);

	Optional<Suggestion> findFirstByTurn_GameOrderByIdDesc(Game game);
}
