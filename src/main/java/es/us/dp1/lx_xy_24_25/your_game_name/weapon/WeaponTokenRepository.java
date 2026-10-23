package es.us.dp1.lx_xy_24_25.your_game_name.weapon;

import java.util.List;
import java.util.Optional;

import org.springframework.data.repository.CrudRepository;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;

public interface WeaponTokenRepository extends CrudRepository<WeaponToken, Integer> {

	List<WeaponToken> findByGameOrderByWeaponAsc(Game game);

	Optional<WeaponToken> findByGameAndWeapon(Game game, WeaponType weapon);
}
