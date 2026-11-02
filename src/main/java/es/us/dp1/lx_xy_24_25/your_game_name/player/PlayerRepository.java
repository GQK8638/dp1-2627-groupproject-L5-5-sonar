package es.us.dp1.lx_xy_24_25.your_game_name.player;

import java.util.Optional;
import java.util.List;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;

public interface PlayerRepository extends CrudRepository<Player, Integer> {

	Optional<Player> findByGameAndUser(Game game, User user);

	boolean existsByGameAndCharacter(Game game, CharacterType character);

	Optional<Player> findByGameAndCharacter(Game game, CharacterType character);

	List<Player> findByGameOrderByIdAsc(Game game);

}
