package es.us.dp1.lx_xy_24_25.your_game_name.game;

import java.util.Optional;

import org.springframework.data.repository.CrudRepository;

public interface GameRepository extends CrudRepository<Game, Integer> {

	Optional<Game> findByCode(String code);

	boolean existsByCode(String code);

	boolean existsByNameIgnoreCaseAndStatus(String name, GameStatus status);

}
