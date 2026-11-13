package es.us.dp1.L5_5_26_27.cluedo.game;

import java.util.Optional;
import java.util.List;

import org.springframework.data.repository.CrudRepository;

public interface GameRepository extends CrudRepository<Game, Integer> {

	Optional<Game> findByCode(String code);

	List<Game> findAll();

	boolean existsByCode(String code);

	boolean existsByNameIgnoreCaseAndStatus(String name, GameStatus status);

}
