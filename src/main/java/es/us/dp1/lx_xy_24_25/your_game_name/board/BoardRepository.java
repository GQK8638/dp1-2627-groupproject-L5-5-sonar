package es.us.dp1.lx_xy_24_25.your_game_name.board;

import java.util.Optional;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;

public interface BoardRepository extends CrudRepository<Board, Integer> {

	Optional<Board> findByGame(Game game);
}
